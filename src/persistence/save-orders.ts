import { throughWagonIds } from '../simulation/through-fleet';
import type { CargoOrder, GameState, Vehicle } from '../shared/types';
import { cargoReason } from '../simulation/cargo';
import { INDUSTRIES, industry } from '../simulation/industries';
import {
  localSite,
  orderDestination,
  orderDuration,
} from '../simulation/economy-wagons';
import { cargoSpec } from '../simulation/wagon-classes';

const PHASES = ['pending', 'working', 'ready', 'collected'];
const known = (id: string) => INDUSTRIES.some((i) => i.id === id);

function invalidAssignment(
  v: Vehicle | undefined,
  o: CargoOrder,
  ordered: Set<string>,
) {
  return (
    !v ||
    v.kind !== 'wagon' ||
    ordered.has(v.id) ||
    v.orderId !== o.id ||
    !PHASES.includes(o.phase) ||
    (o.stockWaitReported !== undefined && o.stockWaitReported !== true) ||
    !known(o.from) ||
    !known(o.to) ||
    industry(o.from).external === industry(o.to).external
  );
}

function tamperedOrder(v: Vehicle, o: CargoOrder) {
  const spec = cargoSpec(v.model, o.commodity);
  return (
    !spec ||
    o.site !== localSite(o.from, o.to, o.commodity) ||
    o.operation !== (industry(o.from).external ? 'unload' : 'load') ||
    !(o.amount > 0) ||
    o.amount > spec.amount + 1e-9 ||
    o.amount > v.capacity ||
    o.duration !== orderDuration(v.model, o) ||
    o.remaining < 0 ||
    o.remaining > o.duration
  );
}

function validateParked(s: GameState, o: CargoOrder) {
  if (o.parkedAt === undefined) return;
  if (
    o.phase !== 'pending' ||
    !Number.isFinite(o.parkedAt) ||
    o.parkedAt < 0 ||
    o.parkedAt > s.time
  )
    throw Error('Ungültige Abstellzeit im Wagenauftrag.');
}

function validateProgress(o: CargoOrder) {
  if (o.phase === 'pending' && !(o.remaining > 0))
    throw Error('Ungültiger Auftragsfortschritt.');
  if (['ready', 'collected'].includes(o.phase) && o.remaining !== 0)
    throw Error('Unfertiger Wagenauftrag.');
}

function expectedLoad(o: CargoOrder) {
  if (o.phase === 'collected') return 0;
  const progress = 1 - o.remaining / o.duration;
  return o.operation === 'load'
    ? o.amount * progress
    : o.amount * (1 - progress);
}

function validateLoad(v: Vehicle, o: CargoOrder) {
  if (
    Math.abs(v.load - expectedLoad(o)) > 1e-6 ||
    v.cargo !== (v.load > 1e-7 ? o.commodity : 'Leer')
  )
    throw Error('Ladung widerspricht Wagenauftrag.');
}

function validateTransportLink(s: GameState, o: CargoOrder) {
  const t = s.economy.transports.find((x) => x.id === o.transportId);
  const settled =
    o.phase === 'collected' ||
    (o.phase === 'ready' && o.operation === 'unload');
  if (!t && settled) return;
  if (!t || t.from !== o.from || t.to !== o.to || t.commodity !== o.commodity)
    throw Error('Wagenauftrag ohne passenden Transportauftrag.');
}

function collected(s: GameState, id: string) {
  const delivered = s.transfers.trips
    .filter((t) => t.phase === 'arrived')
    .map((t) => s.consists.find((c) => c.id === t.consistId));
  return (
    !!s.freight?.history.some((h) => h.outboundIds.includes(id)) ||
    delivered.some((c) => c?.vehicleIds.includes(id))
  );
}

function validateWork(s: GameState, v: Vehicle, o: CargoOrder) {
  if (o.phase === 'working') {
    const c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
    if (
      o.remaining <= 0 ||
      c.plan ||
      cargoReason(s, { ...o, phase: 'pending' })
    )
      throw Error(
        'Ladearbeiten außerhalb der Ladezone oder bei aktiver Fahrt.',
      );
  }
  if (o.phase === 'collected' && !collected(s, v.id))
    throw Error('Wagen noch nicht abgeholt.');
}

function validateOrder(s: GameState, o: CargoOrder, ordered: Set<string>) {
  const v = s.vehicles[o.vehicleId];
  if (invalidAssignment(v, o, ordered)) throw Error('Ungültiger Wagenauftrag.');
  ordered.add(v.id);
  if (tamperedOrder(v, o)) throw Error('Manipulierter Wagenauftrag.');
  validateProgress(o);
  validateParked(s, o);
  validateLoad(v, o);
  if (v.destination !== orderDestination(o))
    throw Error('Wagenziel widerspricht Auftrag.');
  validateTransportLink(s, o);
  validateWork(s, v, o);
}

function validateFreeWagons(
  s: GameState,
  ordered: Set<string>,
  through: string[],
) {
  for (const v of Object.values(s.vehicles)) {
    if (v.kind !== 'wagon' || ordered.has(v.id) || through.includes(v.id))
      continue;
    if (
      v.orderId !== null ||
      v.load !== 0 ||
      v.cargo !== 'Leer' ||
      v.destination !== null
    )
      throw Error('Wagen ohne Auftrag muss leer sein.');
  }
}

export function validateOrders(s: GameState) {
  const ordered = new Set<string>();
  const through = (['goods', 'special'] as const).flatMap((id) =>
    s[id] ? throughWagonIds(id) : [],
  );
  for (const o of s.orders) validateOrder(s, o, ordered);
  if (through.some((id) => ordered.has(id)))
    throw Error('Ungültiger Wagenauftrag.');
  validateFreeWagons(s, ordered, through);
}
