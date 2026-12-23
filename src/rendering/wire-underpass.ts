import { networkLevel } from '../levels/catalog';
import type { Network, Point } from '../shared/types';
import { offsetSample } from '../simulation/geometry';
import { heightAt } from '../simulation/track-height';
import { WIRE_OFFSET } from './wire-track-scan';
import { segmentDistance } from './terrain/terrain-weights';
import { memoByNetwork } from './tracks/track3d/track3d-network-memo';

const lanes = memoByNetwork((n: Network) =>
  Object.entries(networkLevel(n)?.map.wireUnderpasses ?? {}).flatMap(
    ([id, { edge, side }]) => {
      const g = n.edges[edge]?.geometry;
      if (!g) return [];
      const a = offsetSample(g, 0, side * WIRE_OFFSET);
      const b = offsetSample(g, g.length, side * WIRE_OFFSET);
      return [{ id, a, b, g }];
    },
  ),
);

export function underpassHeight(n: Network, p: Point) {
  for (const { a, b, g } of lanes(n)) {
    if (segmentDistance(p, a, b) > 0.6) continue;
    const d =
      ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / g.length;
    return heightAt(g, Math.max(0, Math.min(g.length, d)));
  }
}

export function followUnderpass(n: Network, id: string, points: Point[]) {
  const lane = lanes(n).find((l) => l.id === id);
  if (!lane) return;
  const onLane = (p: Point) => segmentDistance(p, lane.a, lane.b) < 0.05;
  const first = points.findIndex(onLane),
    last = points.findLastIndex(onLane);
  if (first < 0 || last <= first) return;
  points.splice(first + 1, last - first - 1);
  return first;
}
