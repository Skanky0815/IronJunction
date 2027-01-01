import type { Consist, GameState, TransferTrip } from '../shared/types';
import type { DistrictWagon } from '../shared/district-freight';
import { operatingRegion } from '../levels/regions';
import { receivingLength, stopPartners } from '../levels/regions/routes';
import {
  VISIT_ENGINE,
  VISIT_VAN,
  collectOrders,
  localPickups,
  remainingSetOut,
  nextStop,
  planCollection,
  queuedCars,
  serviceNeeded,
} from './collection-plan';
import { importVehicle, receiveCar } from './port-imports';
import { stock, storeState, transfer } from './economy-state';
import { industry, neighbourWait, storeConfig } from './industries';
import { updateTransports } from './economy-transport';
import { announce, directionOf, nextTrain } from './transfer-depart';
import { inboundRun } from './line-run';
import { driveOffstage } from './line-supplies';
import {
  approveReport,
  returnFormation,
  transferBrakeRule,
} from './transfer-formation';
import { manBrakesUpTo } from './brake-manning';
import { requireNeighbourPortal } from './neighbour-connection';
import { offstageAt } from './portals';
import { parked } from './level-kit';
import { consistLength } from './track';
import { emit } from './engine-events';
import { trainLabel } from './train-numbers';
import { clearDeliveredOrder } from './wagon-handover';
import { SERVICE_END, SERVICE_START, timeOfDay } from './service-day';
import { replenish } from './locomotive-classes';

function importCar(s: GameState, w: DistrictWagon) {
  if (w.transport) return receiveCar(s, w);
  const v = importVehicle('dg-' + w.id, w.model, w.brakeCab);
  const { stores } = operatingRegion(s).distribution;
  const source = stores.find(
    (id) => storeConfig(id, w.commodity, s)?.role === 'output',
  )!;
  storeState(s, source, w.commodity)!.produced += w.amount;
  v.load = w.amount;
  v.cargo = w.commodity;
  v.destination = industry(w.destination!, s).name + ' · Durchgang';
  s.vehicles[v.id] = v;
  w.vehicleId = v.id;
  return v.id;
}

function installService(
  s: GameState,
  fleet: ReturnType<typeof planCollection>['fleet'],
) {
  s.consists = s.consists.filter((c) => !c.vehicleIds.includes(VISIT_ENGINE));
  for (const v of fleet) s.vehicles[v.id] = v;
}
function needsRun(s: GameState, plan: ReturnType<typeof planCollection>) {
  const next = plan.path[1];
  return (
    plan.cars.length ||
    plan.wagons.length ||
    localPickups(s, operatingRegion(s).distribution.hub).length ||
    (next && serviceNeeded(s, next))
  );
}
function prepare(s: GameState, peer: string, returning: boolean) {
  const dispatch = s.region!.dispatch!;
  const plan = planCollection(s, peer, returning);
  if (!returning && !needsRun(s, plan)) return;
  installService(s, plan.fleet);

  const through = plan.cars
    .filter((w) => w.destination !== s.levelId)
    .map((w) => importCar(s, w));
  const drop = plan.cars
    .filter((w) => w.destination === s.levelId)
    .map((w) => importCar(s, w));
  drop.push(...collectOrders(s, peer, plan.wagons));
  updateTransports(s);
  dispatch.visit = {
    path: returning ? dispatch.visit!.path : plan.path,
    drop,
    through,
    returning,
    arrival: s.time,
  };
  delete dispatch.urgent;
  return [VISIT_ENGINE, VISIT_VAN, ...through, ...drop];
}

function approaching(s: GameState, peer: string, ids: string[]) {
  const portal = requireNeighbourPortal(s.network, peer, 'inbound');
  const c = parked(
    'bezirk-' + s.nextId++,
    ids,
    portal.position.edgeId,
    0,
    'Übergabe bereit',
  );
  Object.assign(c, offstageAt(portal, consistLength(s, c)));
  c.movementMode = 'train';
  const direction = directionOf(s, portal.id);
  c.train = nextTrain(s, c, direction === 'west' ? 'east' : 'west');
  const formation = inboundFormation(s, ids, peer);
  const run = inboundRun(s, c, portal.id, formation.brakemen);
  const arrival = s.time + run.seconds;
  s.region!.dispatch!.visit!.arrival = arrival;
  const trip = inboundTrip(s, c, peer, portal.id, formation, arrival);
  s.consists.push(c);
  s.transfers.trips.push(trip);
  driveOffstage(s, c, run, 'von ' + industry(peer, s).name);
  announce(s, c.train, arrival);
  reportArrival(s, trip);
}
function inboundFormation(s: GameState, ids: string[], peer: string) {
  const men =
    manBrakesUpTo(
      ids.map((id) => s.vehicles[id]),
      transferBrakeRule(s, peer, 'inbound'),
    ) ?? [];
  const report = returnFormation(
    s,
    { neighbourId: peer, locomotiveId: VISIT_ENGINE },
    ids.slice(1),
    men,
  );
  const formation = approveReport(report);
  formation.settled = true;
  return formation;
}
function inboundTrip(
  s: GameState,
  c: Consist,
  peer: string,
  portalId: string,
  formation: TransferTrip['formation'],
  arrival: number,
): TransferTrip {
  return {
    id: 'uebergabe-' + s.transfers.serial,
    phase: 'returning',
    locomotiveId: VISIT_ENGINE,
    consistId: c.id,
    neighbourId: peer,
    portalId,
    direction: directionOf(s, portalId),
    train: c.train!,
    formation,
    offered: false,
    orderedAt: s.time,
    departedAt: s.time,
    arrivedAt: s.time,
    returnAt: arrival,
    waitReason: '',
  };
}
function reportArrival(s: GameState, trip: TransferTrip) {
  const v = s.region!.dispatch!.visit!;
  const next = nextStop(s)!;
  const msg =
    trainLabel(trip.train) +
    ' aus ' +
    industry(trip.neighbourId, s).name +
    ' · ' +
    v.drop.length +
    ' absetzen, ' +
    v.through.length +
    ' weiter nach ' +
    industry(next, s).name +
    ' · ' +
    localPickups(s, next).length +
    ' abholbereit.';
  emit(s, msg, 'success');
}

export function pendingCollection(s: GameState) {
  const d = operatingRegion(s).distribution;
  return (
    queuedCars(s).length > 0 ||
    stopPartners(d, s.levelId!).some((id) => serviceNeeded(s, id))
  );
}
export function expediteCollection(s: GameState) {
  const d = s.region?.dispatch;
  if (!d || d.visit || d.urgent || !pendingCollection(s))
    throw Error('Keine offene Bedienung für eine Sonderübergabe.');
  d.urgent = true;
  emit(
    s,
    'Dringlichkeit an ' +
      industry(operatingRegion(s).distribution.hub, s).name +
      ' gemeldet.',
  );
}
export function tickCollection(s: GameState) {
  const dispatch = s.region?.dispatch;
  if (
    !dispatch ||
    dispatch.visit ||
    (s.freight && s.freight.phase !== 'complete')
  )
    return;
  const time = timeOfDay(s.time);
  if (time < SERVICE_START || time >= SERVICE_END || !pendingCollection(s))
    return;
  const d = operatingRegion(s).distribution;
  if (
    s.time < dispatch.available ||
    (s.time < dispatch.ready && !dispatch.urgent)
  )
    return;
  const queued = queuedCars(s);
  if (!dispatch.urgent && queued.length && queued[0].transfer!.release > s.time)
    return;
  const ids = prepare(s, d.hub, false);
  if (ids) approaching(s, d.hub, ids);
  else dispatch.available = s.time + d.wait;
}

export function collectionReason(s: GameState, c: Consist, peer: string) {
  const v = s.region?.dispatch?.visit;
  if (!v) return null;
  const engine = c.vehicleIds.includes(VISIT_ENGINE);
  const carried =
    v.through.some((id) => c.vehicleIds.includes(id)) ||
    c.vehicleIds.includes(VISIT_VAN);
  if (!engine)
    return carried
      ? 'Durchgangswagen und Pwg bleiben bei der Übergabelok.'
      : null;
  const next = nextStop(s)!;
  if (peer !== next)
    return 'Die Übergabe fährt weiter nach ' + industry(next, s).name + '.';
  if (
    !c.vehicleIds.includes(VISIT_VAN) ||
    v.through.some((id) => !c.vehicleIds.includes(id))
  )
    return 'Pwg und alle Durchgangswagen wieder beistellen.';
  const drop = remainingSetOut(s, c);
  if (drop.length)
    return (
      'Örtliche Wagen zuerst absetzen · ' +
      drop.map((id) => s.vehicles[id].number).join(', ')
    );
  return couplingReason(s, c, peer);
}
function couplingReason(s: GameState, c: Consist, peer: string) {
  if (
    c.vehicleIds.some(
      (id) => s.vehicles[id].kind === 'locomotive' && id !== VISIT_ENGINE,
    )
  )
    return 'Die Rangierlok zuerst abkuppeln.';
  if (
    s.orders.some(
      (o) =>
        c.vehicleIds.includes(o.vehicleId) &&
        o.operation === 'load' &&
        o.to !== peer,
    )
  )
    return 'Nur Wagen für ' + industry(peer, s).name + ' beistellen.';
  const r = operatingRegion(s);
  const limit =
    peer === r.distribution.hub
      ? r.distribution.maxLength
      : receivingLength(r, peer);
  if (
    consistLength(s, c) > limit ||
    c.vehicleIds.length - 2 > r.distribution.maxWagons
  )
    return 'Übergabe zu lang für ' + industry(peer, s).name + '.';
  return null;
}

function throughDelivery(s: GameState, peer: string) {
  const v = s.region!.dispatch!.visit!;
  const cars = s
    .region!.district!.trains.flatMap((t) => t.wagons)
    .filter((w) => w.vehicleId && v.through.includes(w.vehicleId));
  const pending = new Map<string, number>();
  for (const w of cars) {
    const id = w.destination!;
    const amount = (pending.get(w.commodity) ?? 0) + w.amount;
    pending.set(w.commodity, amount);
    if (
      id !== peer ||
      stock(s, id, w.commodity) + amount >
        storeConfig(id, w.commodity, s)!.capacity
    )
      return 'Wartet auf freien Lagerplatz in ' + industry(id, s).name;
  }
  for (const w of cars) {
    transfer(storeState(s, w.destination!, w.commodity)!, w.amount);
    w.delivered = s.time;
    const car = s.vehicles[w.vehicleId!];
    car.load = 0;
    car.cargo = 'Leer';
    car.destination = null;
  }
  v.through = [];
  return null;
}
function parkCars(s: GameState, c: Consist, trip: TransferTrip) {
  c.vehicleIds = c.vehicleIds.filter(
    (id) => id !== VISIT_ENGINE && id !== VISIT_VAN,
  );
  delete c.train;
  c.status = 'Abgestellt · ' + industry(trip.neighbourId, s).name;
  if (!c.vehicleIds.length)
    s.consists = s.consists.filter((other) => other !== c);
  s.transfers.trips = s.transfers.trips.filter((t) => t !== trip);
}
export function completeCollection(
  s: GameState,
  c: Consist,
  trip: TransferTrip,
) {
  const d = operatingRegion(s).distribution;
  const peer = trip.neighbourId;
  for (const o of [...s.orders])
    if (o.phase === 'collected' && c.vehicleIds.includes(o.vehicleId))
      clearDeliveredOrder(s, o);

  const wait = neighbourWait(peer, s.time, s) ?? throughDelivery(s, peer);
  if (wait) {
    trip.waitReason = wait;
    return;
  }
  trip.exchangeUntil ??= s.time + d.wait;
  if (s.time < trip.exchangeUntil) {
    trip.waitReason = 'Wagenwechsel in ' + industry(peer, s).name;
    return;
  }
  parkCars(s, c, trip);
  if (peer !== d.hub) {
    const ids = prepare(s, peer, true)!;
    approaching(s, peer, ids);
    return;
  }
  releaseEngine(s, trip);
}
function releaseEngine(s: GameState, trip: TransferTrip) {
  const d = operatingRegion(s).distribution,
    dispatch = s.region!.dispatch!,
    peer = trip.neighbourId;
  delete dispatch.visit;
  dispatch.available = s.time + d.headway;
  dispatch.ready = s.time + Math.max(d.collectionWindow, d.headway);
  replenish(s.vehicles[VISIT_ENGINE]);
  s.consists.push({
    ...parked(
      'reserve-' + s.nextId++,
      [VISIT_ENGINE, VISIT_VAN],
      '',
      0,
      'Bereit im Bw',
    ),
    ...offstageAt(requireNeighbourPortal(s.network, peer, 'inbound')),
  });
  emit(
    s,
    trainLabel(trip.train) + ' in ' + industry(peer, s).name + ' zurück.',
    'success',
  );
}
