import type { CargoOrder, GameState } from '../shared/types';
import { EPSILON } from './economy-state';
import { syncCargoVehicle } from './economy-wagons';

function referencedLoading(s: GameState, o: CargoOrder) {
  return s.shunting.some((plan) => {
    const step = plan.steps[plan.current];
    return (
      ['ready', 'running', 'paused'].includes(plan.status) &&
      step?.kind === 'unload' &&
      step.orderIds.includes(o.id)
    );
  });
}

export function releaseUnloadedWagons(s: GameState) {
  const completed = s.orders.filter(
    (o) =>
      o.operation === 'unload' &&
      o.phase === 'ready' &&
      s.vehicles[o.vehicleId].load <= EPSILON &&
      !referencedLoading(s, o),
  );
  for (const o of completed) syncCargoVehicle(s.vehicles[o.vehicleId], null, s);
  if (completed.length)
    s.orders = s.orders.filter((o) => !completed.includes(o));
  return completed.length;
}
