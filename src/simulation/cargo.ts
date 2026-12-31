import { pointLoading } from './point-loading';
import { PARKED_CARGO_DELAY } from './parked-cargo';
import { stockWaitReason } from './cargo-stock';
import { fillable } from './wagon-fill';
import { loadingSection } from './loading-siding';
import { freightPlan, localDelivery } from './level-freight';
import { resumeStockWork } from './stock-radio';
import { reportLoadingStart, reportQuarryStart } from './cargo-radio';
import { underQuarry } from './quarry-site';
import { settleUnloaded } from './settlement';
import { occupiedSection, loadingZoneHint } from './loading-zones';
import type { CargoOrder, Consist, GameState } from '../shared/types';
import { EPSILON, storeState, transfer } from './economy-state';
import { canWorkOrder, syncCargoVehicle } from './economy-wagons';
import {
  isQuarry,
  hoursLabel,
  openAt,
  siteIndustry,
  siteLabel,
} from './industries';
import { occupancy } from './track';

export { stockWaitReason } from './cargo-stock';
export { syncCargoVehicle } from './economy-wagons';

export function cargoBusy(s: GameState, c: Consist) {
  return (
    (!!c.quarry && c.quarry.phase !== 'position') ||
    s.orders.some(
      (o) => o.phase === 'working' && c.vehicleIds.includes(o.vehicleId),
    )
  );
}

function stationary(s: GameState, c: Consist | undefined) {
  return (
    !!c &&
    c.speed === 0 &&
    c.target === null &&
    !c.service &&
    !s.reservations.some((r) => r.consistId === c.id)
  );
}

export function inZone(s: GameState, o: CargoOrder) {
  if (!s.network.edges[o.site]) return false;
  const parts = occupancy(s).filter((p) => p.vehicleId === o.vehicleId);
  return !!occupiedSection(s.network, o.site, parts, o.commodity);
}

export function orderPositioned(s: GameState, o: CargoOrder) {
  return pointLoading(s, o)
    ? underQuarry(s, o.vehicleId, o.site)
    : inZone(s, o);
}

export function cargoReason(s: GameState, o: CargoOrder): string | null {
  const v = s.vehicles[o.vehicleId];
  if (!canWorkOrder(v, o, s))
    return 'Wagenbauart oder Tragfähigkeit passt nicht zum Auftrag.';
  if (o.phase === 'ready' || o.phase === 'collected')
    return 'Wagenauftrag bereits erledigt.';
  if (o.phase === 'working') return 'Ladearbeiten laufen bereits.';
  const c = s.consists.find((c) => c.vehicleIds.includes(o.vehicleId));
  if (!stationary(s, c)) return 'Anhalten und Fahrstraße auflösen.';
  if (orderPositioned(s, o)) return null;
  const message = loadingSection(o.site, s.network)?.message;
  if (message) return message;
  return `Wagen vollständig am ${siteLabel(o.site, s)} in der Ladezone abstellen (${loadingZoneHint(o.site, s.network, o.commodity)}).`;
}

export function startCargo(s: GameState, c: Consist) {
  const orders = s.orders.filter((o) => c.vehicleIds.includes(o.vehicleId));
  const blocked = (o: CargoOrder) =>
    cargoReason(s, o) ?? loadingTimeReason(s, o);
  const eligible = orders.filter((o) => !blocked(o));
  if (!eligible.length)
    throw Error(
      orders.map(blocked).find(Boolean) ??
        'Kein Wagenauftrag in diesem Verband.',
    );
  for (const o of eligible) o.phase = 'working';
  delete c.plan;
  c.status = 'Ladearbeiten';
  return eligible.length;
}

export function loadingTimeReason(s: GameState, o: CargoOrder) {
  const site = siteIndustry(o.site, s);
  if (!openAt(site.loading, s.time))
    return `Verladung am ${site.name} nur ${hoursLabel(site.loading)} Uhr.`;
  return null;
}

export function cargoWaitReason(s: GameState, o: CargoOrder): string | null {
  return loadingTimeReason(s, o) ?? stockWaitReason(s, o);
}

function targetLoad(o: CargoOrder, remaining: number) {
  const share = remaining > 1e-7 ? remaining / o.duration : 0;
  return o.amount * (o.operation === 'load' ? 1 - share : share);
}

function remainingAt(o: CargoOrder, load: number) {
  const share = load / o.amount;
  return o.duration * (o.operation === 'load' ? 1 - share : share);
}

function moveGoods(s: GameState, o: CargoOrder, dt: number) {
  const v = s.vehicles[o.vehicleId];
  const site = siteIndustry(o.site, s);
  const store = storeState(s, site.id, o.commodity)!;
  const config = site.stores.find((x) => x.commodity === o.commodity)!;
  const remaining = Math.max(0, o.remaining - dt);
  const wanted = targetLoad(o, remaining) - v.load;
  const limit = wanted > 0 ? store.amount : config.capacity - store.amount;
  const short = Math.abs(wanted) > limit + EPSILON;
  if (short && limit <= EPSILON) return false;
  const delta = short ? Math.sign(wanted) * limit : wanted;
  transfer(store, -delta);
  v.load = short ? v.load + delta : targetLoad(o, remaining);
  o.remaining = short ? remainingAt(o, v.load) : remaining;
  const t = s.economy.transports.find((x) => x.id === o.transportId);
  if (t && delta > 0) t.loaded += delta;
  if (t && delta < 0) t.delivered -= delta;
  return true;
}

function finishOrder(s: GameState, o: CargoOrder) {
  o.remaining = 0;
  o.phase = 'ready';
  if (o.operation === 'unload') settleUnloaded(s, o);
  return o;
}

function waitForGoods(s: GameState, o: CargoOrder) {
  o.remaining = 0;
  o.phase = 'pending';
  o.parkedAt = Math.max(0, Math.floor(s.time) - PARKED_CARGO_DELAY);
  return null;
}

function progressOrder(s: GameState, o: CargoOrder, dt: number) {
  if (pointLoading(s, o) && !quarryPouring(s, o)) return null;
  if (cargoWaitReason(s, o)) return null;
  const starting = o.operation === 'load' && o.remaining === o.duration;
  if (!moveGoods(s, o, dt)) return null;
  if (
    starting &&
    !pointLoading(s, o) &&
    (freightPlan(s).report.includes(o.site) || localDelivery(s, o.to))
  )
    reportLoadingStart(s, o);
  if (o.remaining > 1e-7) return null;
  if (!fillable(o)) return finishOrder(s, o);
  const c = s.consists.find(
    (c) => c.quarry && c.vehicleIds.includes(o.vehicleId),
  );
  if (c?.quarry) {
    c.quarry.phase = 'position';
    c.quarry.elapsed = 0;
    o.phase = 'pending';
    return null;
  }
  return waitForGoods(s, o);
}

export function tickCargo(s: GameState, dt: number): CargoOrder[] {
  const finished: CargoOrder[] = [];
  for (const o of s.orders) {
    if (o.phase !== 'working') continue;
    const before = s.vehicles[o.vehicleId].load;
    const freshUnload = o.operation === 'unload' && o.remaining === o.duration;
    const done = progressOrder(s, o, dt);
    if (o.stockWaitReported && s.vehicles[o.vehicleId].load !== before)
      resumeStockWork(s, o, freshUnload);
    if (done) finished.push(done);
    syncCargoVehicle(s.vehicles[o.vehicleId], o, s);
    const c = s.consists.find((c) => c.vehicleIds.includes(o.vehicleId))!;
    if (
      pointLoading(s, o) &&
      c.quarry &&
      !c.quarry.startReported &&
      s.vehicles[o.vehicleId].load > before
    ) {
      c.quarry.startReported = true;
      if (isQuarry(s, o.site)) reportQuarryStart(s, o);
      else reportLoadingStart(s, o);
    }
    if (!cargoBusy(s, c))
      c.status =
        o.operation === 'load' && fillable(o)
          ? 'Wartet auf weitere Ware'
          : 'Ladearbeiten abgeschlossen';
  }
  return finished;
}

export function quarryPouring(s: GameState, o: CargoOrder) {
  const c = s.consists.find((c) => c.vehicleIds.includes(o.vehicleId));
  return (
    !!c?.quarry &&
    c.quarry.phase === 'load' &&
    c.quarry.orderIds[c.quarry.index] === o.id &&
    stationary(s, c) &&
    underQuarry(s, o.vehicleId, o.site)
  );
}
