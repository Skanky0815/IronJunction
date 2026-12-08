import { SERVICES } from './train-services';
import type { Consist, GameState, Leg } from '../shared/types';
import { locate, routeTo } from './track';
import { switchLockReason } from './signalling';
import { flankNeeds } from './flank-protection';

export const handSwitchError = (id: string) =>
  `${id}: Handweiche vor Ort passend stellen.`;

export function pointAt(s: GameState, a: Leg, b: Leg) {
  const edge = s.network.edges[a.edgeId];
  const sw = s.network.switches.find(
    (sw) => sw.nodeId === (a.direction === 1 ? edge.to : edge.from),
  );
  if (!sw) return null;
  const branch = [a.edgeId, b.edgeId].find((id) => sw.branches.includes(id))!;
  return { id: sw.id, branch };
}
export function requiredPoints(
  s: GameState,
  c: Consist,
  edgeId: string,
  distance: number,
) {
  const front = locate(s.network, c.path, c.head);
  const route = routeTo(s.network, front, edgeId, distance, true);
  if (!route)
    throw Error('Kein gerichteter Fahrweg zum Ziel. Fahrtrichtung prüfen.');
  const points = new Map<string, string>();
  for (let i = 1; i < route.legs.length; i++) {
    const point = pointAt(s, route.legs[i - 1], route.legs[i]);
    if (!point) continue;
    if (points.has(point.id) && points.get(point.id) !== point.branch)
      throw Error('Fahrweg benötigt widersprüchliche Weichenlagen.');
    points.set(point.id, point.branch);
  }
  return points;
}
function addFlankPoints(
  s: GameState,
  c: Consist,
  edgeId: string,
  distance: number,
  points: Map<string, string>,
) {
  const front = locate(s.network, c.path, c.head);
  const route = routeTo(s.network, front, edgeId, distance, true);
  if (!route) return;
  for (const need of flankNeeds(s.network, route.legs))
    for (const { switchId, branch } of need.switches)
      if (!points.has(switchId)) points.set(switchId, branch);
}
export function preparePoints(
  s: GameState,
  c: Consist,
  edgeId: string,
  distance: number,
) {
  const points = requiredPoints(s, c, edgeId, distance);
  addFlankPoints(s, c, edgeId, distance, points);
  for (const [id, branch] of points) {
    const sw = s.network.switches.find((sw) => sw.id === id)!;
    if (sw.hand && sw.active !== branch) throw Error(handSwitchError(id));
    const reason = sw.active === branch ? null : switchLockReason(s, id);
    if (reason) throw Error(`${id} gesperrt: ${reason}.`);
  }
  for (const [id, branch] of points)
    s.network.switches.find((sw) => sw.id === id)!.active = branch;
}
export function routeOperator(s: GameState, c: Consist) {
  return (
    s.interlockingMode === 'manual' &&
    SERVICES.some((service) => s[service]?.consistId === c.id)
  );
}
