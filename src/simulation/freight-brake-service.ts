import type { Consist, GameState, Vehicle } from '../shared/types';
import { freightBaggage } from './freight-fleet';
import { freightBrakeReason, freightBrakeRule } from './freight-brakes';
import { serviceEngine, lineFor } from './train-services';
import { freightOrigin } from './freight-direction';
import { requireNeighbourPortal } from './neighbour-connection';
import { exitGoal } from './portals';
import { locate, routeTo } from './track';

export function freightPickupBrakes(
  s: GameState,
  c: Consist,
  locomotive?: Vehicle,
) {
  const portal = requireNeighbourPortal(
    s.network,
    freightOrigin(s),
    'outbound',
  );
  const goal = exitGoal(s.network, portal);
  const front = locate(s.network, c.path, c.head);
  const order = routeTo(s.network, front, goal.edgeId, goal.distance, true)
    ? c.vehicleIds
    : c.vehicleIds.toReversed();
  const engine =
    locomotive ??
    (s.freight && s.vehicles[s.freight.locomotiveId]) ??
    serviceEngine(s, lineFor(s, 'freight'));
  return freightBrakeReason(
    [engine, freightBaggage(s), ...order.map((id) => s.vehicles[id])],
    freightBrakeRule(s),
  );
}
