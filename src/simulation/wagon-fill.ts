import type { CargoOrder, GameState, TransportOrder } from '../shared/types';
import { bulkGoods } from './bulk-goods';
import { demandMatched } from './economy-demand';
import { EPSILON, acceptance, available } from './economy-state';
import { orderDuration } from './economy-wagons';

export function openPlan(o: CargoOrder) {
  return Math.max(0, (o.plan ?? o.amount) - o.amount);
}

export function fillable(o: CargoOrder) {
  return openPlan(o) > EPSILON;
}

export function plannedFor(s: GameState, t: TransportOrder) {
  return s.orders
    .filter((o) => o.transportId === t.id)
    .reduce((sum, o) => sum + openPlan(o), 0);
}

export function resizeOrder(s: GameState, o: CargoOrder, amount: number) {
  const v = s.vehicles[o.vehicleId];
  o.amount = amount;
  o.duration = orderDuration(v.model, o, s);
  o.remaining = amount > 0 ? o.duration * (1 - v.load / amount) : o.duration;
  if (o.remaining < 1e-7) o.remaining = 0;
}

export function dropEmpty(s: GameState, t: TransportOrder) {
  const e = s.economy;
  e.transports = e.transports.filter((x) => x !== t);
  if (!e.transports.some((x) => x.demandId === t.demandId))
    e.demands = e.demands.filter(
      (d) => d.id !== t.demandId || d.kind === 'receive',
    );
}

function reclaimStock(s: GameState, t: TransportOrder, wanted: number) {
  let missing = wanted - available(s, t.from, t.commodity);
  for (const other of [...s.economy.transports]) {
    if (missing <= EPSILON) return;
    const d = s.economy.demands.find((x) => x.id === other.demandId);
    if (
      other === t ||
      other.cancelled ||
      other.from !== t.from ||
      other.commodity !== t.commodity
    )
      continue;
    const amount = Math.min(missing, other.amount - other.assigned);
    if (amount <= EPSILON) continue;
    other.amount -= amount;
    if (d?.kind === 'dispatch')
      d.amount = Math.max(d.amount - amount, demandMatched(s, d));
    missing -= amount;
    if (other.amount <= EPSILON && !other.awaiting) dropEmpty(s, other);
  }
}

function extendTransport(s: GameState, t: TransportOrder, wanted: number) {
  const room = bulkGoods(t.commodity)
    ? wanted
    : acceptance(s, t.to, t.commodity);
  reclaimStock(s, t, Math.min(wanted, room));
  const extra = Math.min(wanted, room, available(s, t.from, t.commodity));
  if (extra <= EPSILON) return 0;
  t.amount += extra;
  const d = s.economy.demands.find((x) => x.id === t.demandId)!;
  d.amount = Math.max(d.amount, demandMatched(s, d));
  return extra;
}

export function growOrder(s: GameState, o: CargoOrder) {
  const t = s.economy.transports.find((x) => x.id === o.transportId);
  if (!t || t.cancelled || !fillable(o)) return;
  const wanted = openPlan(o);
  const reserved = Math.min(wanted, Math.max(0, t.amount - t.assigned));
  const gain = reserved + extendTransport(s, t, wanted - reserved);
  if (gain <= EPSILON) return;
  t.assigned += gain;
  resizeOrder(s, o, o.amount + gain);
  if (!fillable(o)) delete o.plan;
}

export function settlePlan(s: GameState, o: CargoOrder) {
  const t = s.economy.transports.find((x) => x.id === o.transportId);
  const load = s.vehicles[o.vehicleId].load;
  if (t) t.assigned -= o.amount - load;
  delete o.plan;
  resizeOrder(s, o, load);
}
