import { underQuarry } from './quarry-site';
import { settleDelivery } from './settlement';
import { coalDeliveryZone } from './coal-sites';
import type { CargoOrder, Consist, GameState } from '../shared/types';
import { EPSILON, storeState, transfer } from './economy-state';
import { syncCargoVehicle } from './economy-wagons';
import { hoursLabel, industry, openAt, siteIndustry } from './industries';
import { occupancy } from './track';
import { cargoSpec } from './wagon-classes';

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

function inZone(s: GameState, o: CargoOrder) {
  const parts = occupancy(s).filter((p) => p.vehicleId === o.vehicleId),
    length = s.network.edges[o.site].geometry.length;
  const zone =
    o.site === 'coal'
      ? coalDeliveryZone(s.network)
      : { low: length - 120, high: length - 2 };
  return (
    !!parts.length &&
    parts.every(
      (p) => p.edgeId === o.site && p.low >= zone.low && p.high <= zone.high,
    )
  );
}

export function cargoReason(s: GameState, o: CargoOrder): string | null {
  const v = s.vehicles[o.vehicleId];
  if (
    v.kind !== 'wagon' ||
    !cargoSpec(v.model, o.commodity) ||
    o.amount > v.capacity
  )
    return 'Wagenbauart oder Tragfähigkeit passt nicht zum Auftrag.';
  if (o.phase === 'ready' || o.phase === 'collected')
    return 'Wagenauftrag bereits erledigt.';
  if (o.phase === 'working') return 'Ladearbeiten laufen bereits.';
  const c = s.consists.find((c) => c.vehicleIds.includes(o.vehicleId));
  if (!stationary(s, c)) return 'Anhalten und Fahrstraße auflösen.';
  if (o.site === 'mine')
    return underQuarry(s, o.vehicleId)
      ? null
      : 'Wagen unter dem mittleren Auslauf des Schotterwerks aufstellen.';
  if (!inZone(s, o) && o.site === 'coal')
    return 'Kohlewagen vollständig in der Entladezone neben dem Bansen abstellen.';
  if (!inZone(s, o))
    return `Wagen vollständig am ${siteIndustry(o.site).name} in der Ladezone abstellen (letzte 120 m, 2 m vor Gleisende frei).`;
  return null;
}

export function startCargo(s: GameState, c: Consist) {
  const orders = s.orders.filter((o) => c.vehicleIds.includes(o.vehicleId));
  const eligible = orders.filter((o) => !cargoReason(s, o));
  if (!eligible.length)
    throw Error(
      orders.map((o) => cargoReason(s, o)).find(Boolean) ??
        'Kein Wagenauftrag in diesem Verband.',
    );
  for (const o of eligible) o.phase = 'working';
  delete c.plan;
  c.status = 'Ladearbeiten';
  return eligible.length;
}

export function cargoWaitReason(s: GameState, o: CargoOrder): string | null {
  const site = siteIndustry(o.site);
  if (!openAt(site.loading, s.time))
    return `Verladung am ${site.name} nur ${hoursLabel(site.loading)} Uhr.`;
  const store = storeState(s, site.id, o.commodity)!;
  const config = site.stores.find((x) => x.commodity === o.commodity)!;
  if (o.operation === 'load' && store.amount <= EPSILON)
    return `Kein ${o.commodity} im Lager des ${site.name}s.`;
  if (o.operation === 'unload' && store.amount >= config.capacity - EPSILON)
    return `Lager für ${o.commodity} am ${site.name} ist voll.`;
  return null;
}

function targetLoad(o: CargoOrder) {
  const progress = 1 - o.remaining / o.duration;
  return o.operation === 'load'
    ? o.amount * progress
    : o.amount * (1 - progress);
}

function moveGoods(s: GameState, o: CargoOrder, remaining: number) {
  const v = s.vehicles[o.vehicleId];
  const store = storeState(s, siteIndustry(o.site).id, o.commodity)!;
  const config = siteIndustry(o.site).stores.find(
    (x) => x.commodity === o.commodity,
  )!;
  const delta = targetLoad({ ...o, remaining }) - v.load;
  const limit = delta > 0 ? store.amount : config.capacity - store.amount;
  if (Math.abs(delta) > limit + EPSILON) return false;
  transfer(store, -delta);
  v.load =
    remaining > 1e-7 ? v.load + delta : o.operation === 'load' ? o.amount : 0;
  const t = s.economy.transports.find((x) => x.id === o.transportId);
  if (t && delta > 0) t.loaded += delta;
  if (t && delta < 0) t.delivered -= delta;
  return true;
}

function finishOrder(s: GameState, o: CargoOrder) {
  const v = s.vehicles[o.vehicleId];
  o.remaining = 0;
  o.phase = 'ready';
  if (o.operation === 'unload') settleDelivery(s, o, o.amount);
  return o.operation === 'load'
    ? `${v.number}: Beladung abgeschlossen. Bereit für die Übergabe nach ${industry(o.to).name}.`
    : `${v.number}: Entladung abgeschlossen. Wagen ist leer und frei.`;
}

function progressOrder(s: GameState, o: CargoOrder, dt: number) {
  if (o.site === 'mine' && !quarryPouring(s, o)) return null;
  if (cargoWaitReason(s, o)) return null;
  const remaining = Math.max(0, o.remaining - dt);
  if (!moveGoods(s, o, remaining)) return null;
  o.remaining = remaining;
  return remaining <= 1e-7 ? finishOrder(s, o) : null;
}

export function tickCargo(s: GameState, dt: number): string[] {
  const messages: string[] = [];
  for (const o of s.orders) {
    if (o.phase !== 'working') continue;
    const message = progressOrder(s, o, dt);
    if (message) messages.push(message);
    syncCargoVehicle(s.vehicles[o.vehicleId], o);
    const c = s.consists.find((c) => c.vehicleIds.includes(o.vehicleId))!;
    if (!cargoBusy(s, c)) c.status = 'Ladearbeiten abgeschlossen';
  }
  return messages;
}

export function quarryPouring(s: GameState, o: CargoOrder) {
  const c = s.consists.find((c) => c.vehicleIds.includes(o.vehicleId));
  return (
    !!c?.quarry &&
    c.quarry.phase === 'load' &&
    c.quarry.orderIds[c.quarry.index] === o.id &&
    stationary(s, c) &&
    underQuarry(s, o.vehicleId)
  );
}
