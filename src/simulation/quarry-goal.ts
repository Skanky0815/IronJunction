import type { Consist, GameState, LoadingSite } from '../shared/types';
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
function candidates(s: GameState, c: Consist, id: string, track?: LoadingSite) {
  const site = quarrySite(s.network, track),
    along = offset(s, c, id);
  return ([1, -1] as const)
    .flatMap((direction) => {
      const distance = site.distance + direction * along;
      const rear = distance - direction * consistLength(s, c);
      if (
        distance < 1 ||
        distance > s.network.edges[site.edgeId].geometry.length - 10 ||
        rear > s.network.edges[site.edgeId].geometry.length - 10
      )
        return [];
      const route = routeTo(
        s.network,
        locate(s.network, c.path, c.head),
        site.edgeId,
        distance,
        true,
      );
      return route?.legs.at(-1)?.direction === direction
        ? [{ edgeId: site.edgeId, distance, cost: route.distance }]
        : [];
    })
    .sort((a, b) => a.cost - b.cost);
}
export function quarryGoal(
  s: GameState,
  c: Consist,
  id: string,
  track?: LoadingSite,
) {
  const option =
    candidates(s, c, id, track)[0] ??
    candidates(s, reversedCopy(s, c), id, track)[0];
  if (!option)
    throw Error(
      'Kein ausreichender Rangierraum oder Fahrweg zur Verladung. Weichenstellung prüfen.',
    );
  return { edgeId: option.edgeId, distance: option.distance };
}
