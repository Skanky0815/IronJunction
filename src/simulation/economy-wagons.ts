import type {
  CargoOrder,
  Commodity,
  GameState,
  IndustryId,
  TransportOrder,
  Vehicle,
} from '../shared/types';
import { EPSILON, nextEconomyId, storeState, transfer } from './economy-state';
import {
  industry,
  industrySite,
  siteIndustry,
  neighbourWait,
  siteLabel,
} from './industries';
import { handlingDuration } from './cargo-handling';
import { cargoSpec, wagonClass } from './wagon-classes';
import { chargeCoalPurchase, settleDelivery } from './settlement';

export const MIN_WAGON_LOAD = 1;

export function localSite(
  from: IndustryId,
  to: IndustryId,
  commodity: Commodity,
) {
  return (industrySite(from, commodity) ?? industrySite(to, commodity))!;
}

export function orderDuration(
  model: string,
  o: Pick<CargoOrder, 'commodity' | 'amount' | 'operation'> &
    Partial<Pick<CargoOrder, 'site'>>,
) {
  const seconds =
    o.site && siteIndustry(o.site)?.secondsPerTonne?.[o.commodity];
  if (seconds) return Math.max(1, Math.round(seconds * o.amount));
  const handled = handlingDuration(o);
  if (handled !== null) return handled;
  const spec = cargoSpec(model, o.commodity)!;
  return Math.max(1, Math.round((spec.duration * o.amount) / spec.amount));
}

export function existingOrderLimit(v: Vehicle, o: CargoOrder) {
  const spec = cargoSpec(v.model, o.commodity);
  if (spec) return spec.amount;
  if (
    v.orderId !== o.id ||
    o.commodity !== 'Schnittholz' ||
    o.operation !== 'load' ||
    o.from !== 'saw'
  )
    return 0;
  const key = wagonClass(v.model)?.key;
  if (key === 'g') return 12;
  return key === 'gml' || key === 'gmlcab' ? 14 : 0;
}

export function canWorkOrder(v: Vehicle, o: CargoOrder) {
  if (v.kind !== 'wagon' || o.amount > v.capacity) return false;
  if (cargoSpec(v.model, o.commodity)) return true;
  return (
    v.load > 0 &&
    v.cargo === o.commodity &&
    o.amount <= existingOrderLimit(v, o)
  );
}

export function wagonAmount(v: Vehicle, t: TransportOrder) {
  const spec = cargoSpec(v.model, t.commodity);
  if (!spec) return 0;
  return Math.min(t.amount - t.assigned, spec.amount, v.capacity);
}

export function orderDestination(o: CargoOrder) {
  if (o.phase === 'collected')
    return o.operation === 'load' ? industry(o.to).name : 'Lindenau';
  if (o.phase === 'ready' && o.to === 'falkenried')
    return 'G6 · Dg nach Falkenried';
  if (o.phase === 'ready')
    return o.operation === 'load' ? `${industry(o.to).name} · Übergabe` : null;
  return siteLabel(o.site);
}

export function syncCargoVehicle(v: Vehicle, o: CargoOrder | null) {
  v.cargo = o && v.load > 1e-7 ? o.commodity : 'Leer';
  v.orderId = o?.id ?? null;
  v.destination = o ? orderDestination(o) : null;
}

function wagonFreight(t: TransportOrder, amount: number) {
  return {
    commodity: t.commodity,
    amount,
    site: localSite(t.from, t.to, t.commodity),
  };
}

export function createWagonOrder(
  s: GameState,
  v: Vehicle,
  t: TransportOrder,
  amount: number,
) {
  if (!cargoSpec(v.model, t.commodity))
    throw Error('Wagenbauart passt nicht zur Ware.');
  const operation = industry(t.from).external ? 'unload' : 'load';
  const base = wagonFreight(t, amount);
  const duration = orderDuration(v.model, { ...base, operation });
  const order: CargoOrder = {
    id: nextEconomyId(s, 'W'),
    vehicleId: v.id,
    transportId: t.id,
    from: t.from,
    to: t.to,
    operation,
    ...base,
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
  if (v.load > EPSILON || !wagonClass(v.model)?.goods) return null;
  for (const t of s.economy.transports) {
    if (!industry(t.from).external || t.cancelled) continue;
    if (from && t.from !== from) continue;
    if (neighbourWait(t.from, s.time)) continue;
    const amount = wagonAmount(v, t);
    if (amount < MIN_WAGON_LOAD - EPSILON) continue;
    return loadNeighbourOrder(s, v, t, amount);
  }
  return null;
}

export function deliveryWait(
  s: GameState,
  station: string,
  orders: CargoOrder[],
) {
  const wait = neighbourWait(station, s.time);
  if (wait) return wait;
  for (const order of orders) {
    if (order.operation !== 'load' || order.to === station) continue;
    const destination = neighbourWait(order.to, s.time);
    if (destination) return destination;
  }
  return null;
}

export function deliverToNeighbour(s: GameState, o: CargoOrder) {
  const v = s.vehicles[o.vehicleId];
  if (o.operation === 'load') {
    const t = s.economy.transports.find((x) => x.id === o.transportId);
    transfer(storeState(s, o.to, o.commodity)!, v.load);
    if (t) t.delivered += v.load;
    settleDelivery(s, o, v.load);
    v.load = 0;
  }
  o.phase = 'collected';
  syncCargoVehicle(v, o);
}

export function departureReady(s: GameState, vehicleId: string) {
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
  syncCargoVehicle(v, order);
  chargeCoalPurchase(s, order);
  return order;
}
