import type { GameState, NeighbourWagonPlacement } from '../shared/types';
import { EPSILON } from './economy-state';
import { industry } from './industries';
import { allowedStock } from './transfer-wagon-need';
import { wagonClass } from './wagon-classes';

function dispatchable(s: GameState, w: NeighbourWagonPlacement) {
  const wagon = s.vehicles[w.vehicleId];
  if (!wagonClass(wagon.model)?.goods || w.move) return false;
  const order = s.orders.find((o) => o.vehicleId === w.vehicleId);
  if (!order) return wagon.load <= EPSILON;
  return (
    order.operation === 'unload' &&
    order.from === w.neighbourId &&
    order.phase === 'pending' &&
    !industry(order.to, s).external &&
    wagon.load > EPSILON
  );
}

export function readyStock(s: GameState, neighbourId: string) {
  return s.transfers.parkedWagons
    .filter(
      (w) =>
        w.neighbourId === neighbourId &&
        allowedStock(s, neighbourId, w.vehicleId) &&
        dispatchable(s, w),
    )
    .map((w) => ({
      vehicle: s.vehicles[w.vehicleId],
      track: w.track,
      destination:
        s.orders.find((o) => o.vehicleId === w.vehicleId)?.to ?? null,
    }));
}
