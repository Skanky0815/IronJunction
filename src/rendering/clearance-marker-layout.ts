import type { Network } from '../shared/types';
import { clearanceMarker } from '../simulation/trackwork';
import { scissors } from './tracks/slip/scissors';

export function clearanceMarkers(network: Network) {
  const crossings = scissors(network);
  const placed = new Set<string>();
  return network.switches.flatMap((sw) => {
    const crossing = crossings.find((c) =>
      c.members.some((m) => sw.branches.includes(m.edgeId)),
    );
    const p = clearanceMarker(network, sw.id);
    if (!crossing) return [{ id: sw.id, ...p }];
    const side = p.x < crossing.point.x ? 'west' : 'east';
    const id = crossing.id + ':' + side;
    if (placed.has(id)) return [];
    placed.add(id);
    return [{ id, x: p.x, y: crossing.point.y, angle: Math.PI / 2 }];
  });
}
