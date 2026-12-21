import type { Mesh, Sphere } from 'three';
import type { Point } from '../../shared/types';
import type { DetailLevel } from '../modular/shape-detail';
import { detailRanges } from '../gpu/model-detail';

export const CAB_FAR = 850;
export const CAB_SHADOW = 50;
export function cabBand(origin: Point, { center, radius }: Sphere) {
  const x = center.x - origin.x,
    y = center.y - origin.y;
  const d = x * x + y * y;
  if (d <= (50 + radius) ** 2) return 0;
  if (d <= (150 + radius) ** 2) return 1;
  if (d <= (400 + radius) ** 2) return 2;
  return d <= (CAB_FAR + radius) ** 2 ? 3 : null;
}
export function cabLevel(band: number): DetailLevel {
  return band === 0 ? 2 : band === 1 ? 1 : 0;
}
const requested = new WeakMap<Mesh, { level: DetailLevel }>();
export function selectDetail(mesh: Mesh, level: DetailLevel) {
  const known = requested.get(mesh);
  if (known) {
    known.level = level;
    return;
  }
  const range = mesh.geometry.drawRange,
    counts = detailRanges.get(range);
  if (!counts) return;
  const state = { level },
    before = mesh.onBeforeRender;
  requested.set(mesh, state);
  let start = 0,
    count = 0;
  mesh.onBeforeRender = function (...args) {
    before.apply(this, args);
    start = range.start;
    count = range.count;
    range.start = state.level === 2 ? 0 : counts[2];
    range.count = counts[state.level];
  };
  mesh.onAfterRender = () => {
    range.start = start;
    range.count = count;
  };
}
