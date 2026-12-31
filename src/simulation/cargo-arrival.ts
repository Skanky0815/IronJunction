import { boardCraneOrder } from './point-loading';
import type { CargoOrder, Consist, GameState } from '../shared/types';
import { inZone, orderPositioned } from './cargo';
import type { Goal } from './engine-guards';
import { canWorkOrder } from './economy-wagons';
import { sample } from './geometry';
import { pointAt } from './interlocking';
import { chooseRoute } from './route-choice';
import { limitAhead } from './stop-markers';
import { journeyPlan } from './journey-plan';
import { reversedCopy } from './journey-reach';
import { loadingSections, loadingZone } from './loading-zones';
import { clearance, switchLockReason } from './signalling';
import { consistLength, locate, routeTo } from './track';

function nearbyOrders(s: GameState, c: Consist, goal: Goal) {
  const point = sample(s.network.edges[goal.edgeId].geometry, goal.distance);
  const reach = consistLength(s, c);
  return s.orders.filter((order) => {
    const edge = s.network.edges[order.site];
    if (
      !edge ||
      order.phase !== 'pending' ||
      !c.vehicleIds.includes(order.vehicleId)
    )
      return false;
    if (!canWorkOrder(s.vehicles[order.vehicleId], order, s)) return false;
    return loadingSections(order.site, s.network).some((site) => {
      if (!s.network.edges[site]) return false;
      const { low, high } = loadingZone(s.network, site, order.commodity);
      const center = sample(s.network.edges[site].geometry, (low + high) / 2);
      return (
        Math.hypot(point.x - center.x, point.y - center.y) <=
        reach + (high - low) / 2
      );
    });
  });
}

function positionedAt(s: GameState, c: Consist, goal: Goal) {
  const front = locate(s.network, c.path, c.head);
  const route =
    s.interlockingMode === 'automatic'
      ? chooseRoute(s, c, goal, (id) => switchLockReason(s, id), pointAt)
      : routeTo(s.network, front, goal.edgeId, goal.distance);
  if (!route) return null;
  const path = [...c.path.slice(0, front.index), ...route.legs];
  const end = c.head + route.distance;
  if (limitAhead(s, path, c.head, end, c.movementMode, c.id)) return null;
  const proposed = { ...c, path };
  if (clearance(s, proposed) < route.distance - 1e-7) return null;
  return { ...proposed, head: end };
}

function projectedArrival(s: GameState, c: Consist, goal: Goal) {
  const plan = journeyPlan(s, c, goal);
  if (!plan) return null;
  let current = plan.reverse ? reversedCopy(s, c) : c;
  for (const turn of plan.turns) {
    const arrived = positionedAt(s, current, turn);
    if (!arrived) return null;
    current = reversedCopy(s, arrived);
  }
  return positionedAt(s, current, goal);
}

export function cargoAtArrival(
  s: GameState,
  c: Consist,
  goal: Goal,
): CargoOrder[] {
  if (c.offstage || c.movementMode !== 'shunt' || !s.network.edges[goal.edgeId])
    return [];
  const orders = nearbyOrders(s, c, goal);
  if (!orders.length) return [];
  const arrival = projectedArrival(s, c, goal);
  if (!arrival) return [];
  const preview = { ...s, consists: [arrival] };
  return orders.filter((o) =>
    boardCraneOrder(s, o) ? inZone(preview, o) : orderPositioned(preview, o),
  );
}
