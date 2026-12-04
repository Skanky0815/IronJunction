import type { Consist, GameState } from '../shared/types';
import { reversedCopy } from './journey-reversal';
import { consistLength, locate, routeTo } from './track';
import { quarrySite } from './quarry-site';

function offset(s: GameState, c: Consist, id: string) {
  let length = 0;
  for (const vehicleId of c.vehicleIds) {
    const v = s.vehicles[vehicleId];
    if (vehicleId === id) return length + v.length / 2;
    length += v.length;
  }
  throw Error('Wagen gehört nicht mehr zum Verband.');
}
function candidates(s: GameState, c: Consist, id: string) {
  const site = quarrySite(s.network),
    along = offset(s, c, id);
  return ([1, -1] as const)
    .flatMap((direction) => {
      const distance = site.distance + direction * along;
      const rear = distance - direction * consistLength(s, c);
      if (
        distance < 1 ||
        distance > s.network.edges.mine.geometry.length - 10 ||
        rear > s.network.edges.mine.geometry.length - 10
      )
        return [];
      const route = routeTo(
        s.network,
        locate(s.network, c.path, c.head),
        'mine',
        distance,
        true,
      );
      return route?.legs.at(-1)?.direction === direction
        ? [{ edgeId: 'mine', distance, cost: route.distance }]
        : [];
    })
    .sort((a, b) => a.cost - b.cost);
}
export function quarryGoal(s: GameState, c: Consist, id: string) {
  const option =
    candidates(s, c, id)[0] ?? candidates(s, reversedCopy(s, c), id)[0];
  if (!option)
    throw Error(
      'Kein ausreichender Rangierraum oder Fahrweg zur Verladung. Handweiche W11 prüfen.',
    );
  return { edgeId: option.edgeId, distance: option.distance };
}
