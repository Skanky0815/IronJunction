import { wagonClass } from './wagon-classes';
import { neighbourPortal } from './neighbour-connection';
import {
  wagonReleaseReason,
  handOverLoads,
  clearDeliveredOrder,
} from './wagon-handover';
import { neighbourYard } from './neighbour-yard-layout';
import { deliveryWait, loadAtNeighbour } from './economy-wagons';
import { planEconomy } from './economy';
import { passengerPlan } from './passenger-plan';
import { operatingRegion } from '../levels/regions';
import { stateLevel } from '../levels/catalog';
import {
  mixedService,
  operation,
  scheduledPlatforms,
} from '../levels/regions/operation';
import type { Consist, GameState } from '../shared/types';
import type { ScheduledRun } from '../shared/scheduled-run';
import { offstageAt, portalById } from './portals';
import { consistLength } from './track';

export function openingWagons(s: GameState, r: ScheduledRun) {
  const mixed = mixedService(s);
  if (!mixed || mixed.number !== r.number) return [];
  const train = stateLevel(s)!.stock.trains.find(
    (t) => t.id === mixed.consist,
  )!;
  return train.units
    .map((v) => v.id)
    .filter((k) => s.vehicles[k]?.kind === 'wagon');
}

export function mixedWagon(s: GameState, r: ScheduledRun, id: string) {
  if (
    !mixedService(s) ||
    s.vehicles[id]?.kind !== 'wagon' ||
    !wagonClass(s.vehicles[id].model)?.goods
  )
    return false;
  const duty = passengerPlan(r.slot, operatingRegion(s)).find(
    (d) => d.runs[0].vehicles[0].id === r.consistId,
  );
  return !!duty && !duty.runs[0].vehicles.some((v) => v.id === id);
}

export function attachOpeningFreight(s: GameState) {
  const mixed = scheduledPlatforms(s).mixed;
  if (!mixed) return;
  const initial = s.consists.find((c) => c.id === mixed.consist)!;
  const run = s.scheduledRuns!.find((r) => r.number === mixed.number);
  if (!run?.returnNumber || run.counter)
    throw Error('Fehlender PmG · ' + mixed.number);
  const c = s.consists.find((x) => x.id === run.consistId)!;
  const wagons = openingWagons(s, run);
  for (const id of initial.vehicleIds)
    if (!wagons.includes(id)) delete s.vehicles[id];
  s.consists = s.consists.filter((x) => x !== initial);
  addFreight(s, c, run, wagons);
}

export function addFreight(
  s: GameState,
  c: Consist,
  run: ScheduledRun,
  wagons: string[],
) {
  c.vehicleIds.push(...wagons);
  Object.assign(
    c,
    offstageAt(portalById(s.network, run.entry), consistLength(s, c)),
  );
}

function fitsYard(station: string, length: number) {
  const tracks = neighbourYard(station).filter((t) =>
    t.roles.includes('passenger'),
  );
  return !tracks.length || tracks.some((t) => t.length >= length);
}

function arrivalTime(s: GameState, r: ScheduledRun) {
  const duty = passengerPlan(r.slot, operatingRegion(s)).find(
    (d) => d.engine.id === r.consistId,
  );
  const back = duty?.runs.find((x) => x.path.number === r.returnNumber);
  const arrival = back?.path.calls[1]?.arrival ?? r.departure;
  return arrival + Math.max(0, s.time - r.departure);
}

export function mixedReason(s: GameState, r: ScheduledRun, c: Consist) {
  const ids = c.vehicleIds.filter((id) => mixedWagon(s, r, id));
  if (!ids.length) return null;
  const plan = operation(s)?.freightLink;
  if (!plan) return 'Güterwagen abstellen und abkuppeln.';
  const exit = neighbourPortal(s.network, plan.via, 'outbound', r.service);
  const orders = s.orders.filter((o) => ids.includes(o.vehicleId));
  if (
    !r.returnNumber ||
    exit?.id !== r.exit ||
    orders.some(
      (o) => o.operation !== 'load' || plan.receivers[o.commodity] !== o.to,
    )
  )
    return 'Güterwagen abstellen und abkuppeln.';
  const length = consistLength(s, c);
  if (
    length > Math.min(exit.zone, portalById(s.network, r.entry).zone) ||
    !fitsYard(plan.via, length) ||
    !fitsYard(s.levelId!, length)
  )
    return 'Zug für die Strecke oder den Bahnsteig zu lang.';
  const reason = wagonReleaseReason(s, ids);
  if (reason || r.phase !== 'preparing' || !orders.length) return reason;
  return deliveryWait(s, plan.via, orders, arrivalTime(s, r));
}

export function receiveMixed(s: GameState, r: ScheduledRun, c: Consist) {
  if (!mixedService(s) || r.visit === 1) return;
  for (const id of c.vehicleIds)
    if (mixedWagon(s, r, id)) loadAtNeighbour(s, s.vehicles[id]);
}

export function deliverMixed(s: GameState, r: ScheduledRun, c: Consist) {
  const plan = operation(s)?.freightLink;
  if (!plan || !mixedService(s)) return true;
  const orders = s.orders.filter(
    (o) => c.vehicleIds.includes(o.vehicleId) && mixedWagon(s, r, o.vehicleId),
  );
  if (!orders.length) return true;
  const wait = handOverLoads(s, plan.via, orders);
  if (wait) {
    r.waitReason = wait;
    r.ready = s.time + 60;
    return false;
  }
  for (const o of orders) clearDeliveredOrder(s, o);
  planEconomy(s);
  return true;
}
