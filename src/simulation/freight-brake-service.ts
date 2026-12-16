import type { Consist, GameState, Vehicle } from '../shared/types';
import { freightBaggage } from './freight-fleet';
import { freightBrakeReason, freightBrakeRule } from './freight-brakes';
import { serviceLocomotive, serviceLines } from './train-services';
import { freightInboundDirection, freightOrigin } from './freight-direction';
import { serviceEntry } from './service-portals';
import { exitGoal } from './portals';
import { locate, routeTo } from './track';

export function freightPickupBrakes(
  s: GameState,
  c: Consist,
  locomotive?: Vehicle,
) {
  const portal = serviceEntry(
    s.network,
    'freight',
    freightInboundDirection(freightOrigin(s)),
  );
  const goal = exitGoal(s.network, portal);
  const front = locate(s.network, c.path, c.head);
  const order = routeTo(s.network, front, goal.edgeId, goal.distance, true)
    ? c.vehicleIds
    : c.vehicleIds.toReversed();
  const engine =
    locomotive ??
    (s.freight && s.vehicles[s.freight.locomotiveId]) ??
    serviceLocomotive(s.vehicles, serviceLines.freight);
  return freightBrakeReason(
    [engine, freightBaggage(), ...order.map((id) => s.vehicles[id])],
    freightBrakeRule(s),
  );
}
