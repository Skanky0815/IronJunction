import type { CargoOrder, Consist, GameState, Vehicle } from '../shared/types';
import { occupancy } from './track';

export function orderFor(v: Vehicle): CargoOrder {
  const open = v.model.startsWith('Om'),
    unloading = v.load > 0;
  const duration = unloading ? 60 : open ? 90 : 120;
  return {
    id: `A-${v.id}`,
    vehicleId: v.id,
    site: open ? 'mine' : 'saw',
    operation: unloading ? 'unload' : 'load',
    commodity: unloading ? 'Stückgut' : open ? 'Schotter' : 'Holz',
    amount: unloading ? 8 : open ? 15 : 12,
    duration,
    remaining: duration,
    phase: 'pending',
  };
}
export function syncCargoVehicle(v: Vehicle, o: CargoOrder) {
  v.cargo = v.load > 1e-7 ? o.commodity : 'Leer';
  v.orderId = o.id;
  v.destination =
    o.phase === 'collected'
      ? 'Lindenau'
      : o.phase === 'ready'
        ? 'Lindenau · Übergabe'
        : o.site === 'mine'
          ? 'Schotterwerk'
          : 'Sägewerk';
}
export function cargoBusy(s: GameState, c: Consist) {
  return s.orders.some(
    (o) => o.phase === 'working' && c.vehicleIds.includes(o.vehicleId),
  );
}
export function cargoReason(s: GameState, o: CargoOrder): string | null {
  if (
    s.vehicles[o.vehicleId].kind !== 'wagon' ||
    o.amount > s.vehicles[o.vehicleId].capacity
  )
    return 'Wagenbauart oder Tragfähigkeit passt nicht zum Auftrag.';
  if (o.phase === 'ready' || o.phase === 'collected')
    return 'Wagenauftrag bereits erledigt.';
  if (o.phase === 'working') return 'Ladearbeiten laufen bereits.';
  const c = s.consists.find((c) => c.vehicleIds.includes(o.vehicleId));
  if (
    !c ||
    c.speed !== 0 ||
    c.target !== null ||
    c.service ||
    s.reservations.some((r) => r.consistId === c.id)
  )
    return 'Anhalten und Fahrstraße auflösen.';
  const parts = occupancy(s).filter((p) => p.vehicleId === o.vehicleId),
    length = s.network.edges[o.site].geometry.length;
  if (
    !parts.length ||
    parts.some(
      (p) => p.edgeId !== o.site || p.low < length - 120 || p.high > length - 2,
    )
  )
    return `Wagen vollständig am ${o.site === 'mine' ? 'Schotterwerk' : 'Sägewerk'} in der Ladezone abstellen (letzte 120 m, 2 m vor Gleisende frei).`;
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
export function tickCargo(s: GameState, dt: number): string[] {
  const messages: string[] = [];
  for (const o of s.orders) {
    if (o.phase !== 'working') continue;
    const c = s.consists.find((c) => c.vehicleIds.includes(o.vehicleId))!;
    // Work remains bound to its stationary wagon, also after loading a save.
    o.remaining = Math.max(0, o.remaining - dt);
    const v = s.vehicles[o.vehicleId],
      progress = 1 - o.remaining / o.duration;
    v.load =
      o.operation === 'load' ? o.amount * progress : o.amount * (1 - progress);
    if (o.remaining <= 1e-7) {
      o.remaining = 0;
      o.phase = 'ready';
      v.load = o.operation === 'load' ? o.amount : 0;
      messages.push(
        `${v.number}: ${o.operation === 'load' ? 'Beladung' : 'Entladung'} abgeschlossen. Bereit für Lindenau.`,
      );
    }
    syncCargoVehicle(v, o);
    if (!cargoBusy(s, c)) c.status = 'Ladearbeiten abgeschlossen';
  }
  return messages;
}
