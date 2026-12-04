import type { Network } from '../../shared/types';
import type { MapSleeper } from './map-turnout-sleepers';
import type { TrackRange } from './map-track-ranges';

export function sleeperBandBoundaries(
  n: Network,
  plans: Map<string, MapSleeper[]>,
) {
  const ranges = Object.fromEntries(
    Object.keys(n.edges).map((id) => [id, [] as TrackRange[]]),
  );
  for (const sw of n.switches)
    for (const id of [sw.stem, ...sw.branches]) {
      const contacts = plans
        .get(sw.id)!
        .map((s) => s.contacts[id])
        .filter((d): d is number => d !== undefined);
      if (!contacts.length) continue;
      ranges[id].push(
        n.edges[id].from === sw.nodeId
          ? { low: 0, high: Math.max(...contacts) }
          : { low: Math.min(...contacts), high: n.edges[id].geometry.length },
      );
    }
  return ranges;
}
