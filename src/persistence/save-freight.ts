import type { Consist, FreightTraffic, GameState } from '../shared/types';
import { visitingFleet } from '../simulation/world';
import { shape, type SaveContext } from './save-shape';
import { locomotiveAllowed } from '../simulation/locomotive-classes';

type FreightVisit = FreightTraffic['history'][number];

const freightPhases = [
  'scheduled',
  'requested',
  'approaching',
  'atSignal',
  'arriving',
  'clearingWest',
  'returnEast',
  'waiting',
  'collecting',
  'departing',
  'complete',
];

function incomingFleet({ s, base }: SaveContext, visit: number) {
  const bought = Array.isArray(s.purchases)
    ? s.purchases.filter((p) => p?.visit === visit).map((p) => p.id)
    : [];
  return [...Object.keys(visitingFleet(base.vehicles, visit)), ...bought];
}

function invalidTimetable(f: FreightTraffic) {
  return (
    typeof f.enabled !== 'boolean' ||
    !Number.isInteger(f.interval) ||
    f.interval < 60 ||
    f.interval > 7200 ||
    !Number.isFinite(f.nextDue) ||
    f.nextDue < 0 ||
    !Number.isFinite(f.availableAt) ||
    f.availableAt < 0 ||
    !Array.isArray(f.history) ||
    ![f.visit - 1, f.visit].includes(f.history.length)
  );
}

function invalidVisit(
  ctx: SaveContext,
  h: FreightVisit,
  i: number,
  last: number,
) {
  return (
    h.visit !== i + 1 ||
    JSON.stringify(h.incomingIds) !==
      JSON.stringify(incomingFleet(ctx, i + 1)) ||
    !Array.isArray(h.outboundIds) ||
    !h.outboundIds.length ||
    !Number.isFinite(h.departedAt) ||
    h.departedAt < last ||
    h.departedAt > ctx.s.time
  );
}

function validateCollected(
  { knownVehicles }: SaveContext,
  h: FreightVisit,
  collected: Set<string>,
) {
  for (const id of h.outboundIds) {
    if (
      !knownVehicles[id] ||
      knownVehicles[id].kind === 'locomotive' ||
      collected.has(id)
    )
      throw Error('Doppelte oder unbekannte Abholung.');
    collected.add(id);
  }
}

export function validateFreightSchedule(ctx: SaveContext) {
  const f = ctx.s.freight;
  if (!f) return;
  if (invalidTimetable(f)) throw Error('Ungültiger Güterfahrplan.');
  const collected = new Set<string>();
  let last = 0;
  for (let i = 0; i < f.history.length; i++) {
    const h = f.history[i];
    if (invalidVisit(ctx, h, i, last))
      throw Error('Ungültiges Übergabearchiv.');
    validateCollected(ctx, h, collected);
    last = h.departedAt;
  }
  if ((f.phase === 'complete') !== (f.history.length === f.visit))
    throw Error('Übergabeumlauf widerspricht Archiv.');
}

function invalidService(
  ctx: SaveContext,
  f: FreightTraffic,
  c: Consist | undefined,
) {
  const template = {
    phase: '',
    consistId: '',
    locomotiveId: '',
    incomingIds: [''],
    cooldown: 0,
    waitReason: '',
  };
  return (
    !shape(f, template) ||
    !freightPhases.includes(f.phase) ||
    f.cooldown < 0 ||
    f.cooldown > 2 ||
    !c?.vehicleIds.includes(f.locomotiveId) ||
    !locomotiveAllowed(ctx.s.vehicles[f.locomotiveId], 'Üb') ||
    JSON.stringify(f.incomingIds) !==
      JSON.stringify(incomingFleet(ctx, f.visit))
  );
}

function invalidOutbound({ knownVehicles }: SaveContext, f: FreightTraffic) {
  return (
    !Array.isArray(f.outboundIds) ||
    !f.outboundIds.length ||
    new Set(f.outboundIds).size !== f.outboundIds.length ||
    f.outboundIds.some(
      (id) => !knownVehicles[id] || knownVehicles[id].kind === 'locomotive',
    ) ||
    !['g2', 'g3', 'g4'].includes(f.outboundEdge ?? '') ||
    typeof f.outboundConsistId !== 'string'
  );
}

function hasUnfinishedOrders(
  s: GameState,
  outboundIds: string[],
  phase: string,
) {
  const expectedPhase = phase === 'complete' ? 'collected' : 'ready';
  return outboundIds.some((id) => {
    const order = s.orders.find((o) => o.vehicleId === id);
    return order ? order.phase !== expectedPhase : s.vehicles[id].load !== 0;
  });
}

function validateOutbound(ctx: SaveContext, f: FreightTraffic, c: Consist) {
  if (!['collecting', 'departing', 'complete'].includes(f.phase)) return;
  if (invalidOutbound(ctx, f)) throw Error('Ungültiger Abholauftrag.');
  const outboundIds = f.outboundIds!;
  if (hasUnfinishedOrders(ctx.s, outboundIds, f.phase))
    throw Error('Abholzug enthält unfertige Wagenaufträge.');
  if (
    f.phase === 'collecting' &&
    !ctx.s.consists.some(
      (x) =>
        x.id === f.outboundConsistId &&
        JSON.stringify(x.vehicleIds) === JSON.stringify(outboundIds),
    )
  )
    throw Error('Abholzug nicht gefunden.');
  if (
    f.phase !== 'collecting' &&
    !outboundIds.every((id) => c.vehicleIds.includes(id))
  )
    throw Error('Abgeholte Fahrzeuge fehlen.');
}

export function validateFreightService(ctx: SaveContext) {
  const f = ctx.s.freight;
  if (!f) return;
  const c = ctx.s.consists.find((c) => c.id === f.consistId);
  if (invalidService(ctx, f, c)) throw Error('Ungültiger Übergabedienst.');
  validateOutbound(ctx, f, c!);
  if (
    ['waiting', 'complete'].includes(f.phase) &&
    (c!.target !== null ||
      c!.speed !== 0 ||
      ctx.s.reservations.some((r) => r.consistId === c!.id))
  )
    throw Error('Wartender Übergabezug darf nicht rollen.');
}
