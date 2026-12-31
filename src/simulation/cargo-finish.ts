import type { CargoOrder, GameState } from '../shared/types';
import { bulkGoods } from './bulk-goods';
import {
  cargoBusy,
  cargoReason,
  orderPositioned,
  syncCargoVehicle,
} from './cargo';
import { reportCargo } from './cargo-radio';
import { EPSILON } from './economy-state';
import { updateTransports } from './economy-transport';
import { emit } from './engine-events';
import { hasLocomotive } from './engine-guards';
import { PARKED_CARGO_DELAY } from './parked-cargo';
import { settleUnloaded } from './settlement';
import { settlePlan } from './wagon-fill';

function orderById(s: GameState, id: string) {
  const o = s.orders.find((x) => x.id === id);
  if (!o) throw Error('Unbekannter Wagenauftrag.');
  return o;
}

function consistOf(s: GameState, o: CargoOrder) {
  return s.consists.find((c) => c.vehicleIds.includes(o.vehicleId))!;
}

export function canFinishLoading(s: GameState, o: CargoOrder) {
  const active = s.consists.find((c) => c.quarry?.orderIds.includes(o.id));
  if (
    active?.quarry &&
    (active.quarry.orderIds[active.quarry.index] !== o.id ||
      active.journey ||
      active.target !== null ||
      active.speed !== 0)
  )
    return false;
  return (
    o.operation === 'load' &&
    (o.phase === 'working' || o.phase === 'pending') &&
    !bulkGoods(o.commodity) &&
    s.vehicles[o.vehicleId].load > EPSILON
  );
}

export function finishLoading(s: GameState, orderId: string) {
  const o = orderById(s, orderId);
  if (!canFinishLoading(s, o))
    throw Error('Diese Beladung lässt sich nicht vorzeitig abschließen.');
  settlePlan(s, o);
  o.remaining = 0;
  o.phase = 'ready';
  delete o.parkedAt;
  delete o.stockWaitReported;
  syncCargoVehicle(s.vehicles[o.vehicleId], o, s);
  updateTransports(s);
  const c = consistOf(s, o);
  const q = c.quarry;
  if (q && q.orderIds[q.index] === o.id) {
    q.phase = 'close';
    q.elapsed = 0;
    q.closeGate = 1;
  }
  if (!cargoBusy(s, c)) c.status = 'Ladearbeiten abgeschlossen';
  reportCargo(s, [o]);
}

export function holdUnloading(s: GameState, orderId: string, held: boolean) {
  const o = orderById(s, orderId);
  if (held ? !(o.operation === 'unload' && o.phase === 'working') : !o.held)
    throw Error('Diese Entladung lässt sich nicht umschalten.');
  const wagon = s.vehicles[o.vehicleId].number;
  const c = consistOf(s, o);
  if (!held) {
    delete o.held;
    if (!hasLocomotive(s, c) && !cargoReason(s, o))
      o.parkedAt = Math.max(0, Math.floor(s.time) - PARKED_CARGO_DELAY);
    return emit(s, `Wagen ${wagon}: Entladung wird fortgesetzt.`);
  }
  settleUnloaded(s, o);
  o.phase = 'pending';
  o.held = true;
  delete o.stockWaitReported;
  const q = c.quarry;
  if (q && q.orderIds[q.index] === o.id) {
    q.phase = 'close';
    q.elapsed = 0;
    q.closeGate = 1;
  }
  if (!cargoBusy(s, c)) c.status = 'Entladung unterbrochen';
  emit(
    s,
    `Wagen ${wagon}: Entladung unterbrochen, Restladung bleibt im Wagen.`,
  );
}

export function releaseHeldWagons(s: GameState) {
  for (const o of s.orders) if (o.held && !orderPositioned(s, o)) delete o.held;
}
