import { lineAllowsEngine, lineFor } from '../simulation/train-services';
import { freightNeighbours, freightPlan } from '../simulation/level-freight';
import { capable } from '../simulation/brake-manning';
import {
  freightBrakeReason,
  freightBrakeRule,
} from '../simulation/freight-brakes';
import { arrivalMarker } from '../simulation/station-limits';
import { stationOf } from '../simulation/station-arrival';
import { PW_DETACHED_PHASES, PW_TURN_PHASES } from '../simulation/freight-pw';
import { neighbourYard } from '../simulation/neighbour-yard-layout';
import type { Consist, FreightTraffic, GameState } from '../shared/types';
import { fleetForVisit, freightVanId } from '../simulation/freight-fleet';
import { consistLength, occupancy, COUPLER_GAP } from '../simulation/track';
import { MAX_VISITING_TRAIN_LENGTH } from '../simulation/traffic';
import { shape, type SaveContext } from './save-shape';

type FreightVisit = FreightTraffic['history'][number];

const inboundPhases = [
  'scheduled',
  'requested',
  'approaching',
  'atSignal',
  'arriving',
];
const freightPhases = [
  ...PW_TURN_PHASES,
  ...inboundPhases,
  'clearingWest',
  'returnEast',
  'waiting',
  'collecting',
  'departing',
  'complete',
];

function incomingFleet({ s }: SaveContext, visit: number) {
  const bought = Array.isArray(s.purchases)
    ? s.purchases.filter((p) => p?.visit === visit).map((p) => p.id)
    : [];
  const stock =
    s.freight?.visit === visit
      ? s.freight.stockIds
      : s.freight?.history?.[visit - 1]?.stockIds;
  return [
    ...Object.keys(fleetForVisit(s, visit)),
    ...bought,
    ...(Array.isArray(stock) ? stock : []),
  ];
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
    !validStock(ctx, h.stockIds) ||
    JSON.stringify(h.incomingIds) !==
      JSON.stringify(incomingFleet(ctx, i + 1)) ||
    !Array.isArray(h.outboundIds) ||
    (!h.outboundIds.length && !h.incomingIds.length) ||
    !Number.isFinite(h.departedAt) ||
    h.departedAt < last ||
    h.departedAt > ctx.s.time
  );
}

function validateCollected(
  { knownVehicles, s }: SaveContext,
  h: FreightVisit,
  collected: Set<string>,
) {
  for (const id of h.stockIds ?? []) collected.delete(id);
  for (const id of h.outboundIds) {
    if (
      id === freightVanId(s) ||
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
  if (
    f.phase === 'complete' &&
    JSON.stringify(f.wagons) !== JSON.stringify(f.history.at(-1)?.wagons)
  )
    throw Error('Gespeicherte Wagenliste widerspricht dem Übergabearchiv.');
  if ((f.phase === 'complete') !== (f.history.length === f.visit))
    throw Error('Übergabeumlauf widerspricht Archiv.');
}

function validStock(ctx: SaveContext, stock: string[] | undefined) {
  return (
    stock === undefined ||
    (Array.isArray(stock) &&
      new Set(stock).size === stock.length &&
      stock.every(
        (id) =>
          typeof id === 'string' &&
          ctx.knownVehicles[id]?.kind === 'wagon' &&
          id !== freightVanId(ctx.s),
      ))
  );
}

function invalidOrigin({ s }: SaveContext, f: FreightTraffic) {
  return (
    (f.collectionOrigin !== undefined &&
      !freightNeighbours(s).includes(f.collectionOrigin)) ||
    (f.deliveryOnly !== undefined &&
      (f.deliveryOnly !== true || !f.collectionOrigin))
  );
}
const serviceTemplate = {
  stationId: '',
  phase: '',
  consistId: '',
  locomotiveId: '',
  incomingIds: [''],
  brakemen: [''],
  cooldown: 0,
  waitReason: '',
};

function invalidService(
  ctx: SaveContext,
  f: FreightTraffic,
  c: Consist | undefined,
) {
  return (
    !shape(f, serviceTemplate) ||
    !freightPhases.includes(f.phase) ||
    !freightPlan(ctx.s).handover ||
    (inboundPhases.includes(f.phase) &&
      f.consistId !== lineFor(ctx.s, 'freight').consistId) ||
    invalidOrigin(ctx, f) ||
    !validFreightYardTrack(f) ||
    !validStock(ctx, f.stockIds) ||
    f.cooldown < 0 ||
    f.cooldown > 2 ||
    !c?.vehicleIds.includes(f.locomotiveId) ||
    (!PW_DETACHED_PHASES.includes(f.phase) &&
      !c?.vehicleIds.includes(freightVanId(ctx.s))) ||
    !lineAllowsEngine(
      lineFor(ctx.s, 'freight'),
      ctx.s.vehicles[f.locomotiveId],
    ) ||
    JSON.stringify(f.incomingIds) !==
      JSON.stringify(incomingFleet(ctx, f.visit)) ||
    invalidBrakemen(ctx, f)
  );
}

function invalidBrakemen({ knownVehicles, s }: SaveContext, f: FreightTraffic) {
  const train = [freightVanId(s), ...f.incomingIds];
  return (
    new Set(f.brakemen).size !== f.brakemen.length ||
    f.brakemen.some((id) => !train.includes(id) || !capable(knownVehicles[id]))
  );
}

function invalidOutbound({ knownVehicles, s }: SaveContext, f: FreightTraffic) {
  return (
    !Array.isArray(f.outboundIds) ||
    !f.outboundIds.length ||
    new Set(f.outboundIds).size !== f.outboundIds.length ||
    f.outboundIds.some(
      (id) =>
        id === freightVanId(s) ||
        !knownVehicles[id] ||
        knownVehicles[id].kind === 'locomotive',
    ) ||
    !stationOf(s.network, f.stationId).trackIds.includes(
      f.outboundEdge ?? '',
    ) ||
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
  const preparing =
    f.phase === 'collecting' || f.pwTurnPurpose === 'collecting';
  if (!preparing && !['departing', 'complete'].includes(f.phase)) return;
  if (f.phase === 'complete' && !f.outboundIds?.length) return;
  if (invalidOutbound(ctx, f)) throw Error('Ungültiger Abholauftrag.');
  const outboundIds = f.outboundIds!;
  if (hasUnfinishedOrders(ctx.s, outboundIds, f.phase))
    throw Error('Abholzug enthält unfertige Wagenaufträge.');
  if (
    preparing &&
    !ctx.s.consists.some(
      (x) =>
        x.id === f.outboundConsistId &&
        JSON.stringify(x.vehicleIds) === JSON.stringify(outboundIds),
    )
  )
    throw Error('Abholzug nicht gefunden.');
  if (!preparing && !outboundIds.every((id) => c.vehicleIds.includes(id)))
    throw Error('Abgeholte Fahrzeuge fehlen.');
}

export function validateFreightService(ctx: SaveContext) {
  const f = ctx.s.freight;
  if (!f) return;
  const c = ctx.s.consists.find((c) => c.id === f.consistId);
  if (invalidService(ctx, f, c)) throw Error('Ungültiger Übergabedienst.');
  validateStationStop(ctx.s, f);
  validatePwArrival(ctx.s, f);
  validatePwTurn(ctx.s, c!, f);
  validateFreightFormation(ctx.s, c!, f);
  validateFreightBrakes(ctx.s, c!);
  validateOutbound(ctx, f, c!);
  if (
    ['waiting', 'complete'].includes(f.phase) &&
    (c!.target !== null ||
      c!.speed !== 0 ||
      ctx.s.reservations.some((r) => r.consistId === c!.id))
  )
    throw Error('Wartender Übergabezug darf nicht rollen.');
}

function validateFreightFormation(s: GameState, c: Consist, f: FreightTraffic) {
  const locomotive = c.vehicleIds.indexOf(f.locomotiveId);
  const baggage = c.vehicleIds.indexOf(freightVanId(s));
  const atEnd = locomotive === 0 || locomotive === c.vehicleIds.length - 1;
  if (
    !atEnd ||
    (!PW_DETACHED_PHASES.includes(f.phase) &&
      Math.abs(locomotive - baggage) !== 1)
  )
    throw Error('Der Pw muss unmittelbar an der Übergabelok bleiben.');
  if (c.target !== null && c.movementMode === 'train' && locomotive !== 0)
    throw Error('Geschobene Zugfahrt der Übergabe ist nicht erlaubt.');
  const load = s.vehicles[freightVanId(s)];
  if (load.load !== 0 || load.orderId !== null || load.destination !== null)
    throw Error('Der Übergabe-Pw ist kein Frachtwagen.');
  const length = c.vehicleIds.reduce(
    (sum, id, i) => sum + s.vehicles[id].length + (i ? COUPLER_GAP : 0),
    0,
  );
  if (length > MAX_VISITING_TRAIN_LENGTH + 1e-6)
    throw Error('Übergabezug ist zu lang.');
}

function validatePwTurn(s: GameState, c: Consist, f: FreightTraffic) {
  const turning = PW_TURN_PHASES.includes(f.phase);
  if (turning !== ['waiting', 'collecting'].includes(f.pwTurnPurpose ?? ''))
    throw Error('Ungültiger Umfahrablauf für den Pw.');
  if (!PW_DETACHED_PHASES.includes(f.phase)) return;
  const baggage = s.consists.find((other) =>
    other.vehicleIds.includes(freightVanId(s)),
  );
  if (
    c.vehicleIds.length !== 1 ||
    !baggage ||
    baggage === c ||
    baggage.vehicleIds.length !== 1 ||
    baggage.offstage ||
    baggage.speed !== 0 ||
    baggage.target !== null ||
    occupancy(s).some(
      (part) =>
        part.consistId === baggage.id &&
        part.edgeId !== f.pwTurnTracks!.holding,
    ) ||
    s.reservations.some((r) => r.consistId === baggage.id) ||
    (c.target !== null && c.movementMode !== 'shunt')
  )
    throw Error(
      'Der Pw muss während des Umfahrens gesichert auf seinem Abstellgleis stehen.',
    );
}

function validateStationStop(s: GameState, f: FreightTraffic) {
  const ids = [f.locomotiveId, freightVanId(s), ...f.incomingIds];
  const length = consistLength(s, { vehicleIds: ids });
  const station = stationOf(s.network, f.stationId);
  if (
    (f.phase === 'arriving' && !f.stop) ||
    (f.stop &&
      !s.network.stopMarkers.some(
        (m) =>
          m.kind === 'stop' &&
          station.trackIds.includes(m.position.edgeId) &&
          m.position.edgeId === f.stop!.edgeId &&
          arrivalMarker(s.network, m, length)?.position.distance ===
            f.stop!.distance,
      ))
  )
    throw Error('Ungültiger Bahnhofshalt der Übergabe.');
  validateTurnTracks(s, f);
}

function validateTurnTracks(s: GameState, f: FreightTraffic) {
  const station = stationOf(s.network, f.stationId);
  const tracks = f.pwTurnTracks;
  if (
    tracks &&
    (tracks.holding === tracks.bypass ||
      ![tracks.holding, tracks.bypass].every((edge) =>
        station.trackIds.includes(edge),
      ))
  )
    throw Error('Ungültige Umfahrgleise im Bahnhof.');
  if (
    [
      ...PW_DETACHED_PHASES,
      'pwLeaving',
      'pwReturnForPickup',
      'returnEast',
    ].includes(f.phase) &&
    !tracks
  )
    throw Error('Umfahrgleise für den Pw fehlen.');
}

function validatePwArrival(s: GameState, f: FreightTraffic) {
  if (!f.pwArrivalStop) return;
  if (
    f.phase !== 'pwArriving' ||
    f.pwArrivalStop.edgeId !== f.pwTurnTracks?.holding ||
    !s.network.stopMarkers.some(
      (m) =>
        m.kind === 'stop' &&
        m.position.edgeId === f.pwArrivalStop!.edgeId &&
        m.position.distance === f.pwArrivalStop!.distance,
    )
  )
    throw Error('Ungültiger Einfahrhalt zum Umsetzen des Pw.');
}

function validateFreightBrakes(s: GameState, c: Consist) {
  if (c.movementMode !== 'train') return;
  const reason = freightBrakeReason(
    c.vehicleIds.map((id) => s.vehicles[id]),
    freightBrakeRule(s),
  );
  if (reason) throw Error(reason);
}

function validFreightYardTrack(f: FreightTraffic) {
  return (
    f.yardTrack === undefined ||
    (!!f.collectionOrigin &&
      f.deliveryOnly === true &&
      neighbourYard(f.collectionOrigin).some(
        (g) => g.id === f.yardTrack && g.roles.includes('receive'),
      ))
  );
}
