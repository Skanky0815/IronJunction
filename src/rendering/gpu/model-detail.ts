import type { Geometry } from '../scene';
import type { BufferGeometry } from 'three';
import type { GpuFace } from './gpu-faces';
import type { DetailLevel } from '../modular/shape-detail';

export type DetailIndices = { reduced: Uint32Array; far: number };

export function detailIndices(
  faces: GpuFace[],
  triangles: number[][],
  index: Uint32Array,
  { far, reduced }: DetailIndices,
) {
  const offsets = [0, far];
  let cursor = 0;
  for (let i = 0; i < faces.length; i++) {
    const level = faces[i].detail ?? 0;
    const end = cursor + triangles[i].length;
    if (level < 2)
      while (cursor < end) reduced[offsets[level]++] = index[cursor++];
    cursor = end;
  }
}

type Update = (level: DetailLevel) => void;
const updates = new Set<Update>();
let level: DetailLevel = 2;
export const modelDetailLevel = () => level;
const ranges = new WeakMap<Geometry, [number, number, number]>();

function watch(update: Update) {
  updates.add(update);
  update(level);
  return () => updates.delete(update);
}

export function setModelScale(scale: number) {
  const next = scale < 6 ? 0 : scale < 16 ? 1 : 2;
  if (next === level) return;
  level = next;
  for (const update of updates) update(level);
}

export function modelIndex(
  full: Uint32Array,
  detail: DetailIndices | undefined,
) {
  if (!detail) return full;
  const index = new Uint32Array(full.length + detail.reduced.length);
  index.set(full);
  index.set(detail.reduced, full.length);
  return index;
}

export function registerDetail(
  geometry: Geometry,
  detail: DetailIndices | undefined,
) {
  if (!detail) return geometry;
  const { far, reduced } = detail;
  ranges.set(geometry, [
    far,
    reduced.length,
    geometry.indexBuffer.data.length - reduced.length,
  ]);
  return geometry;
}

export function detailKey(source: Geometry) {
  return ranges.get(source)?.join('/') ?? '';
}

export const detailRanges = new WeakMap<
  BufferGeometry['drawRange'],
  [number, number, number]
>();
export function bindDetail(source: Geometry, geometry: BufferGeometry) {
  const counts = ranges.get(source);
  if (!counts) return;
  detailRanges.set(geometry.drawRange, counts);
  const stop = watch((i) =>
    geometry.setDrawRange(i === 2 ? 0 : counts[2], counts[i]),
  );
  geometry.addEventListener('dispose', stop);
}
