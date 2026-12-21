import type { Network } from '../shared/types';
import { clearanceMarker } from '../simulation/trackwork';
import { along, diamonds, onAxis } from './tracks/slip/diamond-layout';

export function clearanceMarkers(network: Network) {
  const crossings = diamonds(network).filter((d) => d.kind === 'scissors');
  const placed = new Set<string>();
  return network.switches.flatMap((sw) => {
    const match = crossings.find(({ crossing }) =>
      crossing.members.some((m) => sw.branches.includes(m.edgeId)),
    );
    const p = clearanceMarker(network, sw.id);
    if (!match) return [{ id: sw.id, ...p }];
    const { model } = match;
    const distance = along(model, p);
    const id = model.id + (distance < 0 ? ':start' : ':end');
    if (placed.has(id)) return [];
    placed.add(id);
    const { x, y } = onAxis(model, distance);
    return [{ id, x, y, angle: model.yaw + Math.PI / 2 }];
  });
}
