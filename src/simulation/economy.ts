import { advanceDistrictFreight } from './district-freight';
import { bulkGoods } from './bulk-goods';
import { orderPositioned } from './cargo';
import { fillable, growOrder } from './wagon-fill';
import { commodityName } from '../shared/commodity-name';
import { assignWagons } from './economy-assign';
import { freightPlan } from './level-freight';
import type { GameState, TransportOrder } from '../shared/types';
import { releaseUnloadedWagons } from './cargo-release';
import { closeDemands, planDemands } from './economy-demand';
import { tickProduction } from './economy-production';
import { EPSILON } from './economy-state';
import { finished, matchDemands, updateTransports } from './economy-transport';
import { syncCargoVehicle } from './economy-wagons';
import { emit } from './engine-events';
import { wagonLockedForTransfer } from './transfer-wagon-note';
import { HOUR, industry } from './industries';

export const PLAN_INTERVAL = 60;
export const HISTORY = 12 * HOUR;

function referenced(s: GameState, t: TransportOrder) {
  return s.orders.some(
    (o) =>
      o.transportId === t.id &&
      (o.phase === 'pending' ||
        o.phase === 'working' ||
        (o.phase === 'ready' && o.operation === 'load')),
  );
}

function expired(s: GameState, closedAt: number | null) {
  return closedAt !== null && s.time > closedAt + HISTORY;
}

function pruneEconomy(s: GameState) {
  const e = s.economy;
  e.transports = e.transports.filter(
    (t) => !expired(s, t.closedAt) || referenced(s, t),
  );
  e.demands = e.demands.filter(
    (d) =>
      !expired(s, d.closedAt) || e.transports.some((t) => t.demandId === d.id),
  );
}

export function planEconomy(s: GameState) {
  const plan = freightPlan(s);
  closeDemands(s);
  fillWaitingWagons(s);
  if (plan.demand === 'stock') {
    matchDemands(s);
    planDemands(s, () => matchDemands(s));
  }
  if (plan.assignment === 'manual') releaseUnloadedWagons(s);
  else assignWagons(s);
  updateTransports(s);
  pruneEconomy(s);
}

export function tickEconomy(s: GameState, dt: number) {
  tickProduction(s, dt);
  if (s.region) advanceDistrictFreight(s, s);
  planIfDue(s);
}
export function planIfDue(s: GameState) {
  updateTransports(s);
  if (s.time + EPSILON < s.economy.planAt) return;
  planEconomy(s);
  s.economy.planAt = s.time + freightPlan(s).interval;
}

function fillWaitingWagons(s: GameState) {
  const waiting = s.orders
    .filter(fillable)
    .map((o) => ({ o, placed: orderPositioned(s, o) }))
    .filter(({ o, placed }) => placed || bulkGoods(o.commodity))
    .sort((a, b) => Number(b.placed) - Number(a.placed));
  for (const { o } of waiting) growOrder(s, o);
}

function closePlans(s: GameState, t: TransportOrder) {
  for (const o of s.orders) {
    if (o.transportId !== t.id || !fillable(o)) continue;
    delete o.plan;
    if (o.remaining > 0) continue;
    o.phase = 'ready';
    delete o.parkedAt;
    syncCargoVehicle(s.vehicles[o.vehicleId], o, s);
  }
}

function releaseWagons(s: GameState, t: TransportOrder) {
  const released = s.orders.filter(
    (o) =>
      o.transportId === t.id &&
      o.phase === 'pending' &&
      o.operation === 'load' &&
      o.remaining === o.duration &&
      !s.consists.some((c) => c.quarry?.orderIds.includes(o.id)),
  );
  for (const o of released) {
    t.assigned -= o.amount;
    syncCargoVehicle(s.vehicles[o.vehicleId], null, s);
  }
  s.orders = s.orders.filter((o) => !released.includes(o));
  return released.length;
}

export function cancelTransport(s: GameState, id: string) {
  const t = s.economy.transports.find((x) => x.id === id);
  if (!t) throw Error('Unbekannter Transportauftrag.');
  if (t.cancelled || finished(t))
    throw Error('Der Transportauftrag ist bereits abgeschlossen.');
  if (
    s.orders.some(
      (o) => o.transportId === id && wagonLockedForTransfer(s, o.vehicleId),
    )
  )
    throw Error('Zuerst die angebotene Übergabe abmelden.');
  const wagons = releaseWagons(s, t);
  closePlans(s, t);
  t.amount = Math.max(0, t.assigned);
  if (t.amount < EPSILON) t.amount = 0;
  t.cancelled = true;
  const d = s.economy.demands.find((x) => x.id === t.demandId);
  if (d?.status === 'open') {
    d.status = 'cancelled';
    d.closedAt = s.time;
  }
  updateTransports(s);
  emit(
    s,
    `Transport ${t.id} ${commodityName(t.commodity)} ${industry(t.from, s).name} → ${industry(t.to, s).name} abgebrochen. ${wagons} Wagen freigegeben${t.amount > 0 ? `, ${t.amount.toFixed(1)} t bereits unterwegs werden zugestellt` : ''}.`,
    'warning',
  );
}
