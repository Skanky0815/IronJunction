import { handLimit } from '../shared/level-interlocking';
import type { GameState, Leg } from '../shared/types';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';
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
