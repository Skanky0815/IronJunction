import { offsetSample } from '../simulation/geometry';
import type { Network, Point, TrackEdge } from '../shared/types';
import { localQuay, quayLand, quayLocal } from './harbour-quay-model';

const STEP = 0.5;

export function insideQuay(network: Network, p: Point) {
  const q = network.quay;
  if (!q) return false;
  const l = quayLocal(q, p),
    strip = localQuay(q);
  return l.x >= 0 && l.x <= q.length && l.y >= quayLand(strip) && l.y <= 0;
}

export const outsideQuay = (network: Network) => (shape: { points: Point[] }) =>
  !shape.points.every((p) => insideQuay(network, p));

export function quayRanges(network: Network, edge: TrackEdge) {
  if (!network.quay) return [];
  const ranges: { low: number; high: number }[] = [],
    length = edge.geometry.length;
  let low: number | null = null;
  for (let d = 0; d <= length + STEP; d += STEP) {
    const at = Math.min(d, length),
      inside = insideQuay(network, offsetSample(edge.geometry, at, 0));
    if (inside && low === null) low = at;
    if ((!inside || at === length) && low !== null) {
      ranges.push({ low, high: at });
      low = null;
    }
  }
  return ranges;
}
