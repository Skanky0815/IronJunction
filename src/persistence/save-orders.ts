import { openingWagons } from '../simulation/mixed-passenger';
import { cargoInTransit } from './save-district-visit';
import { THROUGH_SERVICES } from '../simulation/train-services';
import { permittedRoute } from './save-economy';
import { throughPlan, throughWagonIds } from '../simulation/through-fleet';
import type { CargoOrder, GameState, Vehicle } from '../shared/types';
import { cargoReason } from '../simulation/cargo';
import { industry, industrySite } from '../simulation/industries';
import { localDelivery } from '../simulation/level-freight';
import { duty } from '../simulation/level-services';
import { fillable } from '../simulation/wagon-fill';
import type { SaveContext } from './save-shape';
import {
  existingOrderLimit,
  localSite,
  orderDestination,
  orderDuration,
} from '../simulation/economy-wagons';

const PHASES = ['pending', 'working', 'ready', 'collected'];

function invalidAssignment(
  s: GameState,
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
    !permittedRoute(s, o) ||
    (industry(o.from, s).external === industry(o.to, s).external &&
      !localDelivery(s, o.to))
  );
}

function invalidPlan(v: Vehicle, o: CargoOrder, limit: number) {
  if (o.plan === undefined) return false;
  return (
    !fillable(o) ||
    !(o.plan <= Math.min(limit, v.capacity) + 1e-9) ||
    o.operation !== 'load' ||
    !['pending', 'working'].includes(o.phase)
  );
}

function invalidUnloading(v: Vehicle, o: CargoOrder) {
  const unload = o.operation === 'unload';
  return (
    (o.held !== undefined &&
      (o.held !== true || !unload || o.phase !== 'pending')) ||
    (o.settled !== undefined &&
      (!unload || !(o.settled > 0) || o.settled > o.amount - v.load + 1e-6))
  );
}

function tamperedOrder(s: GameState, v: Vehicle, o: CargoOrder) {
  const limit = existingOrderLimit(v, o, s);
  const unload = localDelivery(s, o.to) && o.operation === 'unload';
  return (
    !limit ||
    o.site !==
      (unload
        ? industrySite(o.to, o.commodity, s)
        : localSite(o.from, o.to, o.commodity, s)) ||
    o.operation !==
      (unload || industry(o.from, s).external ? 'unload' : 'load') ||
    !(o.amount > 0 || (o.amount === 0 && fillable(o))) ||
    invalidPlan(v, o, limit) ||
    invalidUnloading(v, o) ||
    o.amount > limit + 1e-9 ||
    o.amount > v.capacity ||
    o.duration !== orderDuration(v.model, o, s) ||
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
  if (o.phase === 'pending' && !(o.remaining > 0 || fillable(o)))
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
  if (invalidAssignment(s, v, o, ordered))
    throw Error('Ungültiger Wagenauftrag.');
  ordered.add(v.id);
  if (tamperedOrder(s, v, o)) throw Error('Manipulierter Wagenauftrag.');
  validateProgress(o);
  validateParked(s, o);
  validateLoad(v, o);
  if (v.destination !== orderDestination(o, s))
    throw Error('Wagenziel widerspricht Auftrag.');
  validateTransportLink(s, o);
  validateWork(s, v, o);
}

function validateFreeWagons(
  { s, base }: SaveContext,
  ordered: Set<string>,
  through: string[],
) {
  for (const v of Object.values(s.vehicles)) {
    if (v.kind !== 'wagon' || ordered.has(v.id) || through.includes(v.id))
      continue;
    const original = base.vehicles[v.id];
    if (
      original &&
      duty(base, 'exchange')?.yard.wagons.includes(v.id) &&
      v.orderId === null &&
      original.orderId === null &&
      v.load === original.load &&
      v.cargo === original.cargo &&
      v.destination === original.destination
    )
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

export function validateOrders(ctx: SaveContext) {
  const { s, base } = ctx;
  const ordered = new Set<string>();
  const through = THROUGH_SERVICES.flatMap((id) =>
    s[id] ? throughWagonIds(throughPlan(base, id, s.vehicles)) : [],
  );
  for (const run of base.scheduledRuns ?? []) {
    const yard = duty(base, 'exchange', run.service)?.yard;
    const train = base.consists.find((c) => c.id === run.consistId)!;
    const parked = base.consists.find((c) => c.id === run.coachId);
    for (const id of [...train.vehicleIds, ...(parked?.vehicleIds ?? [])]) {
      if (yard?.wagons.includes(id) || openingWagons(base, run).includes(id))
        continue;
      const v = s.vehicles[id],
        ref = base.vehicles[id];
      if (
        v.kind === 'wagon' &&
        (v.load !== ref.load || v.cargo !== ref.cargo || v.orderId !== null)
      )
        throw Error('Ungültige Zugladung.');
      through.push(id);
    }
  }
  through.push(...cargoInTransit(s));
  for (const o of s.orders) validateOrder(s, o, ordered);
  if (through.some((id) => ordered.has(id)))
    throw Error('Ungültiger Wagenauftrag.');
  validateFreeWagons(ctx, ordered, through);
}
