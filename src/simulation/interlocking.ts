import { SERVICES } from './train-services';
import type { Consist, GameState, Leg } from '../shared/types';
import { locate, routeTo } from './track';
import { switchLockReason } from './signalling';
import { flankNeeds } from './flank-protection';
import { admissibleRoute, chooseRoute, pointsOf } from './route-choice';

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
  route: { legs: Leg[] },
  points: Map<string, string>,
) {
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
  const route = chooseRoute(
    s,
    c,
    { edgeId, distance },
    (id) => switchLockReason(s, id),
    pointAt,
  );
  if (!route)
    throw Error('Kein gerichteter Fahrweg zum Ziel. Fahrtrichtung prüfen.');
  const points = pointsOf(s, route.legs, pointAt);
  if (!points) throw Error('Fahrweg benötigt widersprüchliche Weichenlagen.');
  addFlankPoints(s, route, points);
  for (const [id, branch] of points) {
    const sw = s.network.switches.find((sw) => sw.id === id)!;
    if (sw.hand && sw.active !== branch) throw Error(handSwitchError(id));
    const reason = sw.active === branch ? null : switchLockReason(s, id);
    if (reason) throw Error(`${id} gesperrt: ${reason}.`);
  }
  for (const [id, branch] of points)
    s.network.switches.find((sw) => sw.id === id)!.active = branch;
}
export function shuntRoute(
  s: GameState,
  c: Consist,
  goal: { edgeId: string; distance: number },
) {
  const reservations = s.reservations;
  s.reservations = reservations.filter((r) => r.consistId !== c.id);
  try {
    return admissibleRoute(
      s,
      { ...c, movementMode: 'shunt' },
      goal,
      (id) => switchLockReason(s, id),
      pointAt,
    );
  } finally {
    s.reservations = reservations;
  }
}
export function routeOperator(s: GameState, c: Consist) {
  return (
    s.interlockingMode === 'manual' &&
    SERVICES.some((service) => s[service]?.consistId === c.id)
  );
}
