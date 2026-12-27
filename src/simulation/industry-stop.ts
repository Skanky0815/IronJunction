import { handLimit } from '../shared/level-interlocking';
import type { Consist, GameState, Leg } from '../shared/types';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import type { Goal } from './engine-guards';
import { locate, routeTo } from './track';
import { stopBoard } from './stop-markers';

export function routeEndDistance(network: GameState['network'], leg: Leg) {
  const marker = stopBoard(network, leg.edgeId, leg.direction);
  if (marker) return marker.position.distance;
  const edge = network.edges[leg.edgeId],
    length = edge.geometry.length;
  const node = leg.direction === 1 ? edge.to : edge.from;
  const hand = network.switches.find((sw) => sw.nodeId === node && sw.hand);
  if (hand) {
    const clearance = network.turnouts.find((t) => t.switchId === hand.id)!
      .clearance[leg.edgeId];
    return leg.direction === 1
      ? length - clearance - SIGNAL_STOP_DISTANCE
      : clearance + SIGNAL_STOP_DISTANCE;
  }
  return leg.direction === 1 ? length - 10 : 10;
}

export function industryStop(
  s: GameState,
  path: Leg[],
  from: number,
  to: number,
) {
  if (s.interlockingMode !== 'manual') return;
  let start = 0;
  for (const leg of path) {
    if (handLimit(s.network, leg)) {
      const distance = routeEndDistance(s.network, leg);
      const at =
        start +
        (leg.direction === 1
          ? distance
          : s.network.edges[leg.edgeId].geometry.length - distance);
      if (from < at - 0.05 && to > at + 1e-7)
        return { edgeId: leg.edgeId, distance };
    }
    start += s.network.edges[leg.edgeId].geometry.length;
  }
}

function blockedClearance(s: GameState, leg: Leg, next: Leg) {
  const edge = s.network.edges[leg.edgeId];
  const node = leg.direction === 1 ? edge.to : edge.from;
  const sw = s.network.switches.find((point) => point.nodeId === node);
  if (!sw) return;
  const branch = leg.edgeId === sw.stem ? next.edgeId : leg.edgeId;
  if (sw.active === branch) return;
  return s.network.turnouts.find((t) => t.switchId === sw.id)!.clearance[
    leg.edgeId
  ];
}

export function switchApproach(s: GameState, c: Consist, goal: Goal) {
  if (s.interlockingMode !== 'manual' || c.movementMode !== 'shunt') return;
  const front = locate(s.network, c.path, c.head);
  const route =
    routeTo(s.network, front, goal.edgeId, goal.distance, true) ??
    routeTo(s.network, front, goal.edgeId, goal.distance, 'all');
  if (!route) return;
  let end = 0;
  for (let i = 0; i < route.legs.length - 1; i++) {
    const leg = route.legs[i];
    end += s.network.edges[leg.edgeId].geometry.length;
    const clearance = blockedClearance(s, leg, route.legs[i + 1]);
    if (clearance === undefined) continue;
    const stop = end - clearance - SIGNAL_STOP_DISTANCE;
    if (stop <= c.head - front.start + 0.05) return;
    const { edgeId, distance } = locate(s.network, route.legs, stop);
    return { edgeId, distance };
  }
}
