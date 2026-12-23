import { batchSize, sections, visibleGroups } from '../terrain/relief-sections';
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Mesh,
  NotEqualStencilFunc,
  PlaneGeometry,
  ReplaceStencilOp,
  ShadowMaterial,
} from 'three';
import { shadowBox, inShadowBox } from './three-cull';
import type { ShadowFit } from './shadow-fit';
import type { Frustum, Object3D, TypedArray } from 'three';
import { reliefIndex } from '../terrain/relief-index';
import type { ShadowReceiver } from './model-engine';
import { boundingSphere } from './three-geometry';

const PLANE_LEVEL = -0.03;
const RELIEF_LIFT = 0.004;
export const RELIEF_BLOCK = 192;

function release(this: BufferAttribute) {
  (this as { array: TypedArray | null }).array = null;
}

function freeze(mesh: Mesh) {
  mesh.updateMatrixWorld(true);
  mesh.matrixAutoUpdate = false;
  mesh.matrixWorldAutoUpdate = false;
  mesh.receiveShadow = true;
  return mesh;
}

type Block = { left: number; right: number; top: number; bottom: number };

export function reliefBlocks(columns: number, rows: number): Block[] {
  const blocks: Block[] = [];
  for (let top = 0; top < rows - 1; top += RELIEF_BLOCK)
    for (let left = 0; left < columns - 1; left += RELIEF_BLOCK)
      blocks.push({
        left,
        top,
        right: Math.min(columns - 1, left + RELIEF_BLOCK),
        bottom: Math.min(rows - 1, top + RELIEF_BLOCK),
      });
  return blocks;
}

export function blockIndex(columns: number, block: Block) {
  const { left, right, top, bottom } = block,
    index = new Uint32Array((right - left) * (bottom - top) * 6);
  let n = 0;
  for (let j = top; j < bottom; j++)
    for (let i = left; i < right; i++) {
      const a = j * columns + i,
        b = a + columns;
      index[n++] = a;
      index[n++] = a + 1;
      index[n++] = b + 1;
      index[n++] = a;
      index[n++] = b + 1;
      index[n++] = b;
    }
  return index;
}

export function ribbonSphere(
  position: ArrayLike<number>,
  columns: number,
  { left, right, top, bottom }: Block,
) {
  const points: number[] = [];
  for (let j = top; j <= bottom; j++)
    for (let i = left; i <= right; i++) {
      const at = (j * columns + i) * 3;
      points.push(position[at], position[at + 1], position[at + 2]);
    }
  return boundingSphere(points);
}

export function blockSphere(
  position: ArrayLike<number>,
  columns: number,
  { left, right, top, bottom }: Block,
) {
  const from = (top * columns + left) * 3,
    to = (bottom * columns + right) * 3;
  let low = Infinity,
    high = -Infinity;
  for (let j = top; j <= bottom; j++)
    for (let i = left; i <= right; i++) {
      const z = position[(j * columns + i) * 3 + 2];
      if (z < low) low = z;
      if (z > high) high = z;
    }
  return boundingSphere([
    position[from],
    position[from + 1],
    low,
    position[to],
    position[to + 1],
    high,
  ]);
}

type ReceiverMesh = Mesh & { crop?: (view: Frustum) => void };

function receiverMesh(geometry: BufferGeometry, material: ShadowMaterial) {
  const grouped = geometry.index!.count >= 2 * batchSize;
  const mesh = new Mesh(geometry, grouped ? [material] : material);
  mesh.position.z = RELIEF_LIFT;
  if (grouped) {
    const parts = sections(geometry, 'position', RELIEF_LIFT);
    const crop = (view: Frustum) => {
      mesh.visible = visibleGroups(geometry, parts, (box) =>
        view.intersectsBox(box),
      );
    };
    return Object.assign(freeze(mesh), { crop });
  }
  return freeze(mesh);
}

function reliefMeshes(relief: ShadowReceiver, material: ShadowMaterial) {
  const position = new BufferAttribute(relief.position, 3);
  position.onUpload(release);
  return reliefBlocks(relief.columns, relief.rows).map((block) => {
    const geometry = new BufferGeometry(),
      indices = relief.curved
        ? blockIndex(relief.columns, block)
        : reliefIndex(relief, block),
      index = new BufferAttribute(indices, 1);
    index.onUpload(release);
    geometry.setAttribute('position', position);
    geometry.setIndex(index);
    geometry.boundingSphere = (relief.curved ? ribbonSphere : blockSphere)(
      relief.position,
      relief.columns,
      block,
    );
    return receiverMesh(geometry, material);
  });
}

export function receiverMaterial() {
  return new ShadowMaterial({
    opacity: 0,
    depthWrite: false,
    side: DoubleSide,
    stencilWrite: true,
    stencilRef: 1,
    stencilFunc: NotEqualStencilFunc,
    stencilZPass: ReplaceStencilOp,
  });
}

function selectReceivers(
  selected: Object3D[],
  meshes: Mesh[],
  plane: Mesh,
  sun: Object3D,
  fit: ShadowFit,
) {
  const {
      center: { x, y },
      half,
    } = fit,
    box = shadowBox(fit);
  box.half += RELIEF_LIFT;
  selected.length = 0;
  selected.push(sun);
  for (const mesh of meshes)
    if (mesh === plane || inShadowBox(box, mesh.geometry.boundingSphere!))
      selected.push(mesh);
  plane.matrixWorld.makeScale(half, half, 1);
  plane.matrixWorld.setPosition(x, y, PLANE_LEVEL);
}
function receiverPlane() {
  const material = receiverMaterial();
  const plane = new Mesh(new PlaneGeometry(2, 2), material);
  const meshes: ReceiverMesh[] = [freeze(plane)];
  return {
    material,
    plane,
    meshes,
    crop(view: Frustum) {
      for (const mesh of meshes) mesh.crop?.(view);
    },
    dispose() {
      for (const mesh of meshes) mesh.geometry.dispose();
      material.dispose();
    },
  };
}
export function createReceivers() {
  const { material, plane, meshes, crop, dispose } = receiverPlane();
  const pending: ShadowReceiver[] = [];
  const selected: Object3D[] = [];
  let key = '';
  return {
    selected,
    meshes,
    crop,
    dispose,
    pending,
    adopt() {
      if (pending.length) key = '';
      for (const relief of pending.splice(0))
        meshes.splice(-1, 0, ...reliefMeshes(relief, material));
    },
    cover(sun: Object3D, fit: ShadowFit, next: string) {
      this.adopt();
      if (key === next) return;
      key = next;
      selectReceivers(selected, meshes, plane, sun, fit);
    },
    shade(strength: number) {
      material.opacity = strength;
      return strength > 0.002;
    },
  };
}
