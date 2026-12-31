import { routeFor } from './district-plan';
import { prepareRotations } from './linked-rotation';
import type { Consist, GameState, Vehicle } from '../shared/types';
import type { Passage } from '../shared/linked-types';
import { settleDelivery } from './settlement';
import { syncCargoVehicle } from './economy-wagons';
import { localId, globalId } from '../linked/vehicle-ids';
import { cargoOf, dropOrder } from '../linked/train-export';
import { trade } from '../linked/trade';
import { operatingRuns, regularRun } from './operating-runs';
import { sharedRoute } from './linked-schedule';
import { serviceRoute } from './line-plan';
import { routeJob } from './network-schedule';
import { throughVehicles } from './through-fleet';
import { stateLevel, levelData, type StationKey } from '../levels/catalog';
import { runEnds } from './run-intent';
import { offstageAt, portalById } from './portals';
import { updateTransports } from './economy-transport';
import { consistLength } from './track';
import { exchangeAction } from './exchange-plan';
import { yard } from './level-services';
import { attachDeliveries } from './scheduled-exchange';
import { assignedBrakemen } from './train-brakemen';

export function clearStock(s: GameState, c: Consist) {
  for (const id of c.vehicleIds) {
    dropOrder(s, id);
    delete s.vehicles[id];
    delete s.transfers.wagonDestinations[id];
  }
  c.vehicleIds = [];
}

export function replaceCars(
  s: GameState,
  c: Consist,
  cars: Record<string, Vehicle>,
) {
  const loco = c.vehicleIds[0];
  for (const id of c.vehicleIds.slice(1)) delete s.vehicles[id];
  Object.assign(s.vehicles, cars);
  c.vehicleIds = [loco, ...Object.keys(cars)];
  Object.assign(
    c,
    offstageAt(portalById(s.network, c.offstage!), consistLength(s, c)),
  );
}

export function prepareLinkedFleet(s: GameState, partner: StationKey) {
  prepareSharedTrains(s, partner);
  prepareRotations(s);
  for (const trip of operatingRuns(s)) {
    if (trip.kind !== 'dispatch' || trip.key === 'counterPassenger') continue;
    const route = routeFor(s, trip.service, trip.consistId);
    if (route.partnerInterval !== undefined) trip.run.interval = route.interval;
  }
}

function prepareSharedTrains(s: GameState, partner: StationKey) {
  const level = stateLevel(s)!;
  const remote = levelData(partner);
  const plans = (s.linked!.plans = {} as Record<string, Vehicle[]>);
  for (const run of operatingRuns(s)) {
    if (run.kind !== 'slot' && run.kind !== 'dispatch') continue;
    const route = serviceRoute(level, run.service, run.consistId);
    if (!route || !sharedRoute(level, remote, run.service, route)) continue;
    if (
      (run.kind === 'slot'
        ? run.run.counter
        : run.key === 'counterPassenger') &&
      !level.counter?.services.every((x) =>
        remote.counter?.services.some((y) => y.number === x.number),
      )
    )
      continue;
    const c = s.consists.find((c) => c.id === run.consistId)!;
    const other = routeJob(remote, run.service, route);
    if (other?.kind === 'exchange') {
      const plan = remote.stock.through[other.service]!;
      replaceCars(s, c, throughVehicles(plan, other.yard.formation));
    }
    plans[c.id] = c.vehicleIds.map((id) => structuredClone(s.vehicles[id]));
    if (run.kind === 'slot' && run.run.counter) continue;
    const entry = runEnds(s, run).entry.link;
    if (entry.kind === 'virtual' && entry.neighbourId === partner)
      clearStock(s, c);
  }
}

export function planningFleet(s: GameState, c: Consist) {
  const plan = s.linked?.plans?.[c.id];
  if (!plan || c.vehicleIds.length) return;
  const vehicles = { ...s.vehicles };
  for (const v of plan) vehicles[v.id] = v;
  return {
    state: { ...s, vehicles },
    train: { ...c, vehicleIds: plan.map((v) => v.id) },
  };
}

export function sendFleet(s: GameState, c: Consist, id: string): Passage {
  const station = s.levelId!;
  const vehicles = c.vehicleIds.map((key) => ({
    ...structuredClone(s.vehicles[key]),
    id: globalId(key, station),
    orderId: null,
  }));
  const cargo = c.vehicleIds.flatMap((key) => cargoOf(s, key, station));
  const brakes = assignedBrakemen(s, c).map((key) => globalId(key, station));
  for (const entry of cargo) {
    const order = s.orders.find(
      (o) => o.vehicleId === localId(entry.vehicleId, station),
    );
    if (order?.operation === 'load') settleDelivery(s, order, entry.amount);
  }
  clearStock(s, c);
  if (cargo.length) updateTransports(s);
  return {
    type: 'passage',
    station,
    to: s.linked!.partner,
    id,
    at: s.time,
    vehicles,
    cargo,
    brakes,
    train: { ...c.train! },
  };
}

function bindFleet(s: GameState, c: Consist, passage: Passage) {
  const run = regularRun(s, c.id)!;
  if (run.kind === 'dispatch') {
    run.run.locomotiveId = c.vehicleIds[0];
    if ('brakemen' in run.run)
      run.run.brakemen = passage.brakes.map((id) => localId(id, s.levelId!));
  }
  if (run.kind === 'slot' && exchangeAction(s, run.run) === 'drop') {
    const plan = yard(s);
    const group = c.vehicleIds.slice(plan.core);
    if (group.length) s.linked!.yardWagons = group;
    run.run.track = group.length ? plan.drop : plan.arrival;
    attachDeliveries(s, run.run, c);
  }
  if (run.kind === 'dispatch' && run.key === 'counterPassenger')
    s.linked!.counterOrigin = passage.id;
  for (const load of passage.cargo) {
    trade(s, load.commodity, load.amount);
    (s.linked!.transit ??= {})[localId(load.vehicleId, s.levelId!)] =
      load.commodity;
  }
}

export function finishTransit(s: GameState, c: Consist) {
  const transit = s.linked?.transit;
  if (!transit) return;
  for (const id of c.vehicleIds) {
    if (!transit[id]) continue;
    const v = s.vehicles[id];
    trade(s, transit[id], -v.load);
    v.load = 0;
    syncCargoVehicle(s.vehicles[id], null);
    delete transit[id];
  }
}

export function takeFleet(
  s: GameState,
  c: Consist,
  p: Passage,
  portal: string,
) {
  const cars = p.vehicles.map((v) => ({
    ...structuredClone(v),
    id: localId(v.id, s.levelId!),
  }));
  if (c.vehicleIds.length || cars.some((v) => s.vehicles[v.id]))
    throw Error('Fahrplanverband bereits vorhanden.');
  const ids = cars.map((v) => v.id);
  const vehicles = Object.fromEntries(cars.map((v) => [v.id, v]));
  const length = consistLength({ ...s, vehicles }, { vehicleIds: ids });
  const position = offstageAt(portalById(s.network, portal), length);
  Object.assign(s.vehicles, vehicles);
  Object.assign(c, position, { vehicleIds: ids, train: { ...p.train } });
  bindFleet(s, c, p);
  delete s.linked!.inbox![p.id];
  s.linked!.receipts![p.id] = p.at;
}
