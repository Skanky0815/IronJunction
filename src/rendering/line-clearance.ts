import type { Network, Point } from '../shared/types';
import { turnoutTrackRanges } from './tracks/map-track-ranges';
import { slipFootprint } from './tracks/slip/slip-map-frame';
import { memoByNetwork } from './tracks/track3d/track3d-network-memo';
import { trackHits } from './terrain/track-index';

export const lineExclusions = memoByNetwork((n: Network) => {
  const ranges = turnoutTrackRanges(n);
  for (const [id, list] of Object.entries(ranges)) {
    const zones = [
      ...list,
      ...slipFootprint(n, id).map(([low, high]) => ({ low, high })),
    ].sort((a, b) => a.low - b.low);
    const merged: typeof list = [];
    for (const z of zones) {
      const last = merged.at(-1);
      if (last && z.low - last.high < 6)
        last.high = Math.max(last.high, z.high);
      else merged.push({ ...z });
    }
    ranges[id] = merged;
  }
  return ranges;
});

export function freeCrossing(
  n: Network,
  a: Point,
  b: Point,
  perpendicular = true,
) {
  const ranges = lineExclusions(n);
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  return trackHits(n, a, b, true).every(
    (h) =>
      (!perpendicular || Math.abs(Math.sin(angle - h.angle)) >= 0.98) &&
      !ranges[h.edge.id].some(
        (r) => r.low - 2 <= h.distance && h.distance <= r.high + 2,
      ),
  );
}
