import type { Consist, GameState } from '../shared/types';
import { locate, routeTo } from './track';
import { switchLockReason } from './signalling';

export function requiredPoints(
  s: GameState,
  c: Consist,
  edgeId: string,
  distance: number,
) {
  const route = routeTo(
    s.network,
    locate(s.network, c.path, c.head),
    edgeId,
    distance,
    true,
  );
  if (!route)
    throw Error('Kein gerichteter Fahrweg zum Ziel. Fahrtrichtung prüfen.');
  const points = new Map<string, string>();
  for (let i = 1; i < route.legs.length; i++) {
    const a = route.legs[i - 1],
      b = route.legs[i],
      edge = s.network.edges[a.edgeId];
    const sw = s.network.switches.find(
      (sw) => sw.nodeId === (a.direction === 1 ? edge.to : edge.from),
    );
    if (!sw) continue;
    const branch = [a.edgeId, b.edgeId].find((id) => sw.branches.includes(id))!;
    if (points.has(sw.id) && points.get(sw.id) !== branch)
      throw Error('Fahrweg benötigt widersprüchliche Weichenlagen.');
    points.set(sw.id, branch);
  }
  return points;
}
export function preparePoints(
  s: GameState,
  c: Consist,
  edgeId: string,
  distance: number,
) {
  const points = requiredPoints(s, c, edgeId, distance);
  // Check all locks before touching any point; route failure rolls back below.
  for (const [id, branch] of points) {
    const sw = s.network.switches.find((sw) => sw.id === id)!;
    const reason = sw.active === branch ? null : switchLockReason(s, id);
    if (reason) throw Error(`${id} gesperrt: ${reason}.`);
  }
  for (const [id, branch] of points)
    s.network.switches.find((sw) => sw.id === id)!.active = branch;
}
export function routeOperator(s: GameState, c: Consist) {
  return (
    s.interlockingMode === 'manual' &&
    (s.freight?.consistId === c.id || s.passenger?.consistId === c.id)
  );
}
