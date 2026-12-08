import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Mesh,
  PlaneGeometry,
  ShadowMaterial,
} from 'three';
import type { TypedArray } from 'three';
import type { ShadowReceiver } from './model-engine';
import { boundingSphere } from './three-geometry';

const PLANE_LEVEL = -0.03;
const RELIEF_LIFT = 0.004;

function freeze(mesh: Mesh) {
  mesh.updateMatrixWorld(true);
  mesh.matrixAutoUpdate = false;
  mesh.matrixWorldAutoUpdate = false;
  mesh.receiveShadow = true;
  return mesh;
}

function reliefMesh(relief: ShadowReceiver, material: ShadowMaterial) {
  const geometry = new BufferGeometry(),
    position = new BufferAttribute(relief.position, 3),
    index = new BufferAttribute(relief.index, 1);
  geometry.setAttribute('position', position);
  geometry.setIndex(index);
  geometry.boundingSphere = boundingSphere(relief.position);
  for (const attribute of [position, index])
    attribute.onUpload(function (this: BufferAttribute) {
      (this as { array: TypedArray | null }).array = null;
    });
  const mesh = new Mesh(geometry, material);
  mesh.position.z = RELIEF_LIFT;
  return freeze(mesh);
}

export function createReceivers() {
  const material = new ShadowMaterial({
    opacity: 0,
    depthWrite: false,
    side: DoubleSide,
  });
  const plane = new Mesh(new PlaneGeometry(2, 2), material);
  const meshes = [freeze(plane)],
    pending: ShadowReceiver[] = [];
  return {
    meshes,
    pending,
    adopt() {
      for (const relief of pending.splice(0))
        meshes.push(reliefMesh(relief, material));
    },
    cover(x: number, y: number, half: number) {
      plane.matrixWorld.makeScale(half, half, 1);
      plane.matrixWorld.setPosition(x, y, PLANE_LEVEL);
    },
    shade(strength: number) {
      material.opacity = strength;
      return strength > 0.002;
    },
    dispose() {
      for (const mesh of meshes) mesh.geometry.dispose();
      material.dispose();
    },
  };
}
