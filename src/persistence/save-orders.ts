import { throughWagonIds } from '../simulation/through-fleet';
import type { CargoOrder, GameState, Vehicle } from '../shared/types';
import { orderFor, cargoReason } from '../simulation/cargo';
import { wagonClass } from '../simulation/wagon-classes';

function invalidAssignment(
  v: Vehicle | undefined,
  order: CargoOrder,
  ordered: Set<string>,
) {
  return (
    !v ||
    v.kind !== 'wagon' ||
    ordered.has(v.id) ||
    order.id !== `A-${v.id}` ||
    v.orderId !== order.id ||
    !['pending', 'working', 'ready', 'collected'].includes(order.phase)
  );
}

function tamperedOrder(v: Vehicle, order: CargoOrder) {
  const expected = orderFor({
    ...v,
    load: order.operation === 'unload' ? 8 : 0,
  });
  return (
    order.site !== expected.site ||
    order.operation !== expected.operation ||
    order.commodity !== expected.commodity ||
    order.amount !== expected.amount ||
    order.amount > v.capacity ||
    order.duration !== expected.duration ||
    order.remaining < 0 ||
    order.remaining > order.duration
  );
}

function validateProgress(v: Vehicle, order: CargoOrder) {
  if (order.operation === 'unload' && !wagonClass(v.model)?.unload)
    throw Error('Unpassende Wagenbauart für Auftrag.');
  if (order.phase === 'pending' && order.remaining !== order.duration)
    throw Error('Ungültiger Auftragsfortschritt.');
  if (['ready', 'collected'].includes(order.phase) && order.remaining !== 0)
    throw Error('Unfertiger Wagenauftrag.');
}

function validateLoad(v: Vehicle, order: CargoOrder) {
  const expectedLoad =
    order.operation === 'load'
      ? order.amount * (1 - order.remaining / order.duration)
      : (order.amount * order.remaining) / order.duration;
  if (
    Math.abs(v.load - expectedLoad) > 1e-6 ||
    v.cargo !== (v.load > 1e-7 ? order.commodity : 'Leer')
  )
    throw Error('Ladung widerspricht Wagenauftrag.');
}

function expectedDestination(order: CargoOrder) {
  if (order.phase === 'collected') return 'Lindenau';
  if (order.phase === 'ready') return 'Lindenau · Übergabe';
  return order.site === 'mine' ? 'Schotterwerk' : 'Sägewerk';
}

function validateWork(s: GameState, v: Vehicle, order: CargoOrder) {
  if (order.phase === 'working') {
    const c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
    if (
      order.remaining <= 0 ||
      c.plan ||
      cargoReason(s, { ...order, phase: 'pending' })
    )
      throw Error(
        'Ladearbeiten außerhalb der Ladezone oder bei aktiver Fahrt.',
      );
  }
  if (
    order.phase === 'collected' &&
    !s.freight?.history.some((h) => h.outboundIds.includes(v.id))
  )
    throw Error('Wagen noch nicht abgeholt.');
}

function validateOrder(s: GameState, order: CargoOrder, ordered: Set<string>) {
  const v = s.vehicles[order.vehicleId];
  if (invalidAssignment(v, order, ordered))
    throw Error('Ungültiger Wagenauftrag.');
  ordered.add(v.id);
  if (tamperedOrder(v, order)) throw Error('Manipulierter Wagenauftrag.');
  validateProgress(v, order);
  validateLoad(v, order);
  if (v.destination !== expectedDestination(order))
    throw Error('Wagenziel widerspricht Auftrag.');
  validateWork(s, v, order);
}

export function validateOrders(s: GameState) {
  const ordered = new Set<string>();
  const through = (['goods', 'special'] as const).flatMap((id) =>
    s[id] ? throughWagonIds(id) : [],
  );
  for (const order of s.orders) validateOrder(s, order, ordered);
  if (through.some((id) => ordered.has(id)))
    throw Error('Ungültiger Wagenauftrag.');
  if (
    ordered.size !==
    Object.values(s.vehicles).filter(
      (v) => v.kind === 'wagon' && !through.includes(v.id),
    ).length
  )
    throw Error('Wagenaufträge unvollständig.');
}
