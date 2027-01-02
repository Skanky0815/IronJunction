import type { CargoOrder, GameState } from '../shared/types';
import { automaticConsist } from './freight';
import { cargoBusy } from './cargo';
import { emit } from './engine-events';
import { wagonLockedForTransfer } from './transfer-wagon-note';
import { updateTransports } from './economy-transport';
import { dropEmpty } from './wagon-fill';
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

export function unstartedLoad(s: GameState, o: CargoOrder) {
  return (
    o.operation === 'load' &&
    o.phase === 'pending' &&
    o.remaining === o.duration &&
    s.vehicles[o.vehicleId].load <= EPSILON &&
    !s.consists.some((c) => c.quarry?.orderIds.includes(o.id))
  );
}

function plannedLoading(s: GameState, id: string) {
  return s.shunting.some(
    (p) =>
      p.status !== 'done' &&
      p.status !== 'cancelled' &&
      (p.dispatch?.orderIds.includes(id) ||
        p.steps
          .slice(p.current)
          .some((step) => step.kind === 'load' && step.orderIds.includes(id))),
  );
}

export function canReleaseAssignment(s: GameState, o: CargoOrder) {
  if (!unstartedLoad(s, o) || plannedLoading(s, o.id)) return false;
  const c = s.consists.find((c) => c.vehicleIds.includes(o.vehicleId));
  return (
    !!c &&
    !automaticConsist(s, c) &&
    !cargoBusy(s, c) &&
    !wagonLockedForTransfer(s, o.vehicleId) &&
    s.expressGoods?.vehicleId !== o.vehicleId
  );
}

export function releaseWagonAssignment(s: GameState, orderId: string) {
  const o = s.orders.find((o) => o.id === orderId);
  if (!o || !canReleaseAssignment(s, o))
    throw Error('Diese Wagenzuweisung lässt sich nicht lösen.');
  const t = s.economy.transports.find((t) => t.id === o.transportId)!;
  const v = s.vehicles[o.vehicleId];
  t.assigned = Math.max(0, t.assigned - o.amount);
  syncCargoVehicle(v, null, s);
  s.orders = s.orders.filter((order) => order !== o);
  if (
    t.amount <= EPSILON &&
    !s.orders.some((order) => order.transportId === t.id)
  )
    dropEmpty(s, t);
  updateTransports(s);
  emit(s, v.number + ' ist wieder frei.', 'success');
}
