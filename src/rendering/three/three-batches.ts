import {
  BufferGeometry,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedMesh,
} from 'three';
import type { Material, Matrix4, Sphere } from 'three';

export type BatchSource = {
  geometry: BufferGeometry;
  material: Material;
  depth: Material;
  glow: boolean;
  letters?: boolean;
  casts: boolean;
};
export type Batch = {
  mesh: InstancedMesh;
  place: InstancedBufferAttribute | null;
  capacity: number;
  count: number;
  dirty: boolean;
  placed: boolean;
};

export const batchCapacity = (members: number) =>
  Math.max(4, 2 ** Math.ceil(Math.log2(members)));

function sharedGeometry(source: BufferGeometry) {
  const geometry = new BufferGeometry();
  for (const [name, attribute] of Object.entries(source.attributes))
    geometry.setAttribute(name, attribute);
  geometry.setIndex(source.index);
  geometry.drawRange = source.drawRange;
  return geometry;
}

function placeAttribute(geometry: BufferGeometry, capacity: number) {
  const place = new InstancedBufferAttribute(new Float32Array(capacity * 3), 3);
  place.setUsage(DynamicDrawUsage);
  geometry.setAttribute('aPlace', place);
  return place;
}

export function createBatch(
  source: BatchSource,
  members: number,
  bounds: Sphere | null,
): Batch {
  const capacity = batchCapacity(members),
    geometry = sharedGeometry(source.geometry),
    mesh = new InstancedMesh(geometry, source.material, capacity);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.customDepthMaterial = source.depth;
  mesh.matrixAutoUpdate = false;
  mesh.matrixWorldAutoUpdate = false;
  mesh.castShadow = source.casts;
  mesh.receiveShadow = true;
  mesh.frustumCulled = !!bounds;
  mesh.boundingSphere = bounds;
  mesh.count = 0;
  return {
    mesh,
    place:
      source.glow || source.letters ? placeAttribute(geometry, capacity) : null,
    capacity,
    count: 0,
    dirty: false,
    placed: false,
  };
}

export function writeInstance(
  batch: Batch,
  matrix: Matrix4,
  place: ArrayLike<number>,
  row = 0,
) {
  const at = batch.count++,
    target = batch.mesh.instanceMatrix.array,
    from = matrix.elements;
  for (let i = 0; i < 16; i++) {
    const value = Math.fround(from[i]);
    if (target[at * 16 + i] === value) continue;
    target[at * 16 + i] = value;
    batch.dirty = true;
  }
  if (!batch.place) return;
  const spot = batch.place.array,
    offset = at * 3;
  if (
    spot[offset] === place[0] &&
    spot[offset + 1] === place[1] &&
    spot[offset + 2] === row
  )
    return;
  spot[offset] = place[0];
  spot[offset + 1] = place[1];
  spot[offset + 2] = row;
  batch.placed = true;
}

export function closeBatch(batch: Batch) {
  batch.mesh.count = batch.count;
  if (batch.dirty) batch.mesh.instanceMatrix.needsUpdate = true;
  if (batch.placed) batch.place!.needsUpdate = true;
  batch.dirty = batch.placed = false;
}

export function disposeBatch({ mesh, place }: Batch) {
  const geometry = mesh.geometry;
  for (const name of Object.keys(geometry.attributes))
    if (geometry.attributes[name] !== place) geometry.deleteAttribute(name);
  geometry.setIndex(null);
  geometry.dispose();
  mesh.dispose();
}
