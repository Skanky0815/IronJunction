import type {
  CargoOrder,
  Commodity,
  GameState,
  IndustryId,
  TransportOrder,
  Vehicle,
} from '../shared/types';
import {
  EPSILON,
  nextEconomyId,
  receive,
  storeState,
  stock,
  transfer,
} from './economy-state';
import {
  industry,
  industrySite,
  siteIndustry,
  neighbourWait,
  siteLabel,
} from './industries';
import { handlingDuration } from './cargo-handling';
import { exchangeWagon } from './level-shunting';
import { cargoSpec, wagonClass } from './wagon-classes';
import { chargeCoalPurchase, settleDelivery } from './settlement';

export function localSite(
  from: IndustryId,
  to: IndustryId,
  commodity: Commodity,
  s: GameState,
) {
  return (industrySite(from, commodity, s) ?? industrySite(to, commodity, s))!;
}

export function orderDuration(
  model: string,
  o: Pick<CargoOrder, 'commodity' | 'amount' | 'operation'> &
    Partial<Pick<CargoOrder, 'site'>>,
  s: GameState,
) {
  const seconds =
    o.site && siteIndustry(o.site, s)?.secondsPerTonne?.[o.commodity];
  if (seconds) return Math.max(1, Math.round(seconds * o.amount));
  const handled = handlingDuration(o);
  if (handled !== null) return handled;
  const spec = cargoSpec(model, o.commodity)!;
  return Math.max(1, Math.round((spec.duration * o.amount) / spec.amount));
}

export function existingOrderLimit(v: Vehicle, o: CargoOrder, s: GameState) {
  const spec = cargoSpec(v.model, o.commodity);
  if (spec) return spec.amount;
  if (v.orderId !== o.id || o.operation !== 'load') return 0;
  const key = wagonClass(v.model)?.key;
  const limits = industry(o.from, s)?.existingLoads?.[o.commodity];
  return key ? (limits?.[key] ?? 0) : 0;
}

export function canWorkOrder(v: Vehicle, o: CargoOrder, s: GameState) {
  if (v.kind !== 'wagon' || o.amount > v.capacity) return false;
  const spec = cargoSpec(v.model, o.commodity);
  if (spec) return o.amount <= spec.amount + EPSILON;
  return (
    v.load > 0 &&
    v.cargo === o.commodity &&
    o.amount <= existingOrderLimit(v, o, s)
  );
}

export function wagonAmount(v: Vehicle, t: TransportOrder) {
  const spec = cargoSpec(v.model, t.commodity);
  if (!spec) return 0;
  return Math.min(t.amount - t.assigned, spec.amount, v.capacity);
}

export function orderDestination(o: CargoOrder, s: GameState) {
  if (o.phase === 'collected')
    return o.operation === 'load'
      ? industry(o.to, s).name
      : industry(o.from, s).name;
  const target = industry(o.to, s);
  if (o.phase === 'ready' && target.collectionTrack && exchangeWagon(s, o))
    return target.collectionTrack.toUpperCase() + ' · Dg nach ' + target.name;
  if (o.phase === 'ready')
    return o.operation === 'load'
      ? `${industry(o.to, s).name} · Übergabe`
      : null;
  return siteLabel(o.site, s);
}

export function syncCargoVehicle(v: Vehicle, o: null): void;
export function syncCargoVehicle(
  v: Vehicle,
  o: CargoOrder | null,
  s: GameState,
): void;
export function syncCargoVehicle(
  v: Vehicle,
  o: CargoOrder | null,
  s?: GameState,
) {
  v.cargo = o && v.load > 1e-7 ? o.commodity : 'Leer';
  v.orderId = o?.id ?? null;
  v.destination = o ? orderDestination(o, s!) : null;
}

function wagonFreight(t: TransportOrder, amount: number, s: GameState) {
  return {
    commodity: t.commodity,
    amount,
    site: localSite(t.from, t.to, t.commodity, s),
  };
}

function checkLoad(v: Vehicle, commodity: Commodity, amount: number) {
  const spec = cargoSpec(v.model, commodity);
  if (!spec) throw Error('Wagenbauart passt nicht zur Ware.');
  if (!(amount > 0 && amount <= Math.min(v.capacity, spec.amount) + EPSILON))
    throw Error('Lademenge liegt außerhalb der zulässigen Grenzen.');
}

export function createWagonOrder(
  s: GameState,
  v: Vehicle,
  t: TransportOrder,
  amount: number,
  plan = amount,
) {
  checkLoad(v, t.commodity, Math.max(amount, plan));
  const operation = industry(t.from, s).external ? 'unload' : 'load';
  const base = wagonFreight(t, amount, s);
  const duration = orderDuration(v.model, { ...base, operation }, s);
  const order: CargoOrder = {
    id: nextEconomyId(s, 'W'),
    vehicleId: v.id,
    transportId: t.id,
    from: t.from,
    to: t.to,
    operation,
    ...base,
    ...(plan > amount + EPSILON ? { plan } : {}),
    duration,
    remaining: duration,
    phase: 'pending',
  };
  s.orders = s.orders.filter((o) => o.vehicleId !== v.id);
  s.orders.push(order);
  t.assigned += amount;
  return order;
}

export function loadAtNeighbour(s: GameState, v: Vehicle, from?: string) {
  if (
    (s.region && v.orderId) ||
    v.load > EPSILON ||
    !wagonClass(v.model)?.goods
  )
    return null;
  for (const t of s.economy.transports) {
    if (!industry(t.from, s).external || t.cancelled) continue;
    if (from && t.from !== from) continue;
    if (neighbourWait(t.from, s.time, s)) continue;
    const amount = s.region
      ? Math.min(wagonAmount(v, t), stock(s, t.from, t.commodity))
      : wagonAmount(v, t);
    if (amount <= EPSILON) continue;
    return loadNeighbourOrder(s, v, t, amount);
  }
  return null;
}

export function deliveryWait(
  s: GameState,
  station: string,
  orders: CargoOrder[],
  time = s.time,
) {
  const wait = neighbourWait(station, time, s);
  if (wait) return wait;
  for (const order of orders) {
    if (order.operation !== 'load' || order.to === station) continue;
    const destination = neighbourWait(order.to, time, s);
    if (destination) return destination;
  }
  return null;
}

export function deliverToNeighbour(s: GameState, o: CargoOrder) {
  const v = s.vehicles[o.vehicleId];
  if (o.operation === 'load') {
    const t = s.economy.transports.find((x) => x.id === o.transportId);
    receive(s, o.to, o.commodity, v.load);
    if (t) t.delivered += v.load;
    settleDelivery(s, o, v.load);
    v.load = 0;
  }
  o.phase = 'collected';
  syncCargoVehicle(v, o, s);
}

export function departureReady(s: GameState, vehicleId: string) {
  if (s.region?.dispatch?.visit?.through.includes(vehicleId)) return true;
  const o = s.orders.find((x) => x.vehicleId === vehicleId);
  return o ? o.phase === 'ready' : s.vehicles[vehicleId].load <= EPSILON;
}

export function loadNeighbourOrder(
  s: GameState,
  v: Vehicle,
  t: TransportOrder,
  amount: number,
) {
  const order = createWagonOrder(s, v, t, amount);
  transfer(storeState(s, t.from, t.commodity)!, -amount);
  t.loaded += amount;
  v.load = amount;
  syncCargoVehicle(v, order, s);
  chargeCoalPurchase(s, order);
  return order;
}
