import type { Network, Switch } from '../../shared/types';
import { outward, TRACK_GAUGE } from '../../simulation/trackwork';
import type { MapSleeper } from './map-turnout-sleepers';
import { SLEEPER } from './sleeper-model';

export function turnoutTailSleepers(n: Network, sw: Switch, s: MapSleeper) {
  return Object.entries(s.contacts).map(([id, contact]) => {
    const edge = n.edges[id],
      forward = edge.from === sw.nodeId;
    const distance = forward ? contact : edge.geometry.length - contact;
    const d = distance + SLEEPER.spacing,
      p = outward(edge, sw.nodeId, d);
    return {
      ...s,
      id: `${sw.id}:tail:${id}`,
      point: p,
      yaw: p.angle,
      low: -SLEEPER.length / 2,
      high: SLEEPER.length / 2,
      seats: [-TRACK_GAUGE / 2, TRACK_GAUGE / 2],
      paired: false,
      station: s.station + SLEEPER.spacing,
      contacts: { [id]: forward ? d : edge.geometry.length - d },
    };
  });
}
