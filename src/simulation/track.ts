import type {
  Consist,
  GameState,
  Leg,
  Network,
  TrackPosition,
} from '../shared/types';
import { sample } from './geometry';
export const COUPLER_GAP = 0;
export function pathLength(network: Network, path: Leg[]) {
  return path.reduce((s, l) => s + network.edges[l.edgeId].geometry.length, 0);
}
export function consistLength(
  state: GameState,
  c: Pick<Consist, 'vehicleIds'>,
) {
  return (
    c.vehicleIds.reduce((s, id) => s + state.vehicles[id].length, 0) +
    Math.max(0, c.vehicleIds.length - 1) * COUPLER_GAP
  );
}
export function locate(
  network: Network,
  path: Leg[],
  coordinate: number,
): TrackPosition & { index: number; start: number } {
  let start = 0;
  for (let i = 0; i < path.length; i++) {
    const leg = path[i],
      length = network.edges[leg.edgeId].geometry.length;
    if (coordinate <= start + length + 1e-8 || i === path.length - 1) {
      const offset = Math.max(0, Math.min(length, coordinate - start));
      return {
        edgeId: leg.edgeId,
        distance: leg.direction === 1 ? offset : length - offset,
        direction: leg.direction,
        index: i,
        start,
      };
    }
    start += length;
  }
  throw Error('Leerer Verbandspfad');
}
export function vehiclePoses(state: GameState) {
  return state.consists.flatMap((c) => {
    let offset = 0;
    return c.vehicleIds.map((id) => {
      const v = state.vehicles[id],
        p = locate(state.network, c.path, c.head - offset - v.length / 2),
        q = sample(state.network.edges[p.edgeId].geometry, p.distance);
      offset += v.length + COUPLER_GAP;
      return {
        id,
        consistId: c.id,
        offstage: !!c.offstage,
        ...p,
        ...q,
        angle: q.angle + (p.direction * v.facing === -1 ? Math.PI : 0),
      };
    });
  });
}
export type TrackOccupancy = {
  edgeId: string;
  low: number;
  high: number;
  consistId: string;
  vehicleId: string;
};
export function occupancy(state: GameState): TrackOccupancy[] {
  const result: TrackOccupancy[] = [];
  for (const c of state.consists) {
    if (c.offstage) continue;
    let offset = 0;
    for (const id of c.vehicleIds) {
      const v = state.vehicles[id],
        rear = c.head - offset - v.length,
        front = c.head - offset;
      let start = 0;
      for (const leg of c.path) {
        const length = state.network.edges[leg.edgeId].geometry.length;
        const lo = Math.max(0, rear - start),
          hi = Math.min(length, front - start);
        if (hi > lo + 1e-8)
          result.push({
            edgeId: leg.edgeId,
            low: leg.direction === 1 ? lo : length - hi,
            high: leg.direction === 1 ? hi : length - lo,
            consistId: c.id,
            vehicleId: id,
          });
        start += length;
      }
      offset += v.length + COUPLER_GAP;
    }
  }
  return result;
}
export function transitions(
  network: Network,
  leg: Leg,
  planSwitches: boolean | 'all' = false,
): Leg[] {
  const edge = network.edges[leg.edgeId],
    node = leg.direction === 1 ? edge.to : edge.from,
    sw = network.switches.find((s) => s.nodeId === node);
  const free = planSwitches === 'all' || (planSwitches && !sw?.hand);
  return Object.values(network.edges)
    .filter(
      (e) =>
        e.id !== edge.id &&
        (e.from === node || e.to === node) &&
        (!sw ||
          (leg.edgeId === sw.stem &&
            (free ? sw.branches.includes(e.id) : e.id === sw.active)) ||
          ((free
            ? sw.branches.includes(leg.edgeId)
            : leg.edgeId === sw.active) &&
            e.id === sw.stem)),
    )
    .map((e) => ({ edgeId: e.id, direction: e.from === node ? 1 : -1 }));
}
type TrackRoute = { legs: Leg[]; distance: number };
type RouteCandidate = { leg: Leg; cost: number; legs: Leg[] };

function sameEdgeRoute(
  start: TrackPosition,
  edgeId: string,
  distance: number,
): TrackRoute | null {
  if (start.edgeId !== edgeId) return null;
  const delta = (distance - start.distance) * start.direction;
  return delta >= 0
    ? { legs: [{ edgeId, direction: start.direction }], distance: delta }
    : null;
}

function initialCandidates(
  network: Network,
  start: TrackPosition,
  planSwitches: boolean | 'all',
): RouteCandidate[] {
  const first = network.edges[start.edgeId],
    remaining =
      start.direction === 1
        ? first.geometry.length - start.distance
        : start.distance;
  return transitions(network, start, planSwitches).map((leg) => ({
    leg,
    cost: remaining,
    legs: [{ edgeId: start.edgeId, direction: start.direction }, leg],
  }));
}

function searchRoute(
  network: Network,
  queue: RouteCandidate[],
  [edgeId, distance]: [string, number],
  planSwitches: boolean | 'all',
): TrackRoute | null {
  const visited = new Set<string>();
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const item = queue.shift()!;
    const key = item.leg.edgeId + item.leg.direction;
    if (visited.has(key)) continue;
    visited.add(key);
    const length = network.edges[item.leg.edgeId].geometry.length;
    if (item.leg.edgeId === edgeId)
      return {
        legs: item.legs,
        distance:
          item.cost + (item.leg.direction === 1 ? distance : length - distance),
      };
    for (const leg of transitions(network, item.leg, planSwitches))
      queue.push({ leg, cost: item.cost + length, legs: [...item.legs, leg] });
  }
  return null;
}

export function routeTo(
  network: Network,
  start: TrackPosition,
  edgeId: string,
  distance: number,
  planSwitches: boolean | 'all' = false,
): TrackRoute | null {
  return (
    sameEdgeRoute(start, edgeId, distance) ??
    searchRoute(
      network,
      initialCandidates(network, start, planSwitches),
      [edgeId, distance],
      planSwitches,
    )
  );
}

export function pruneEmptyConsists(s: GameState) {
  s.consists = s.consists.filter(
    (c) => c.vehicleIds.length || s.linked?.plans?.[c.id],
  );
}
