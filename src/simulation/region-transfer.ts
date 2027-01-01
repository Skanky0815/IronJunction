import type {
  GameState,
  Consist,
  CargoOrder,
  TransferTrip,
} from '../shared/types';
import { operatingRegion, isDistributor } from '../levels/regions';
import { receivingLimit } from './district-deliveries';
import { commonPath } from '../levels/regions/routes';
import { segment, travelSeconds } from '../levels/regions/network';
import { handOverLoads, clearDeliveredOrder } from './wagon-handover';
import { updateTransports } from './economy-transport';
import { loadAtNeighbour } from './economy-wagons';
import { industry } from './industries';
import { COUPLER_GAP, consistLength } from './track';
import { offstageAt, portalById } from './portals';
import { parked } from './level-kit';
import { driveOffstage } from './line-supplies';
import { lineRun } from './line-run';
import { formationVehicles } from './transfer-formation-rules';

export function outboundLoads(s: GameState, ids: string[]) {
  return ids.flatMap((id) =>
    s.orders.filter(
      (o) =>
        o.vehicleId === id && o.operation === 'load' && o.phase !== 'collected',
    ),
  );
}
export function deliveryPath(s: GameState, ids: string[], first: string) {
  const destinations = outboundLoads(s, ids).map((o) => o.to);
  if (!destinations.length) return [first];
  return commonPath(operatingRegion(s).distribution, destinations, first);
}
export function mixedTargets(s: GameState, group: Consist, neighbour: string) {
  if (!isDistributor(s))
    return outboundLoads(s, group.vehicleIds).some((o) => o.to !== neighbour);
  return !deliveryPath(s, group.vehicleIds, neighbour);
}
export function distributionReason(s: GameState, ids: string[], first: string) {
  if (!isDistributor(s)) return null;
  const path = deliveryPath(s, ids, first);
  if (!path) return 'Die Wagen müssen auf demselben Laufweg liegen.';
  const train = formationVehicles(ids.map((id) => s.vehicles[id]));
  const loads = outboundLoads(
    s,
    train.map((v) => v.id),
  );
  if (
    loads.some(
      (o, i) => i > 0 && path.indexOf(o.to) > path.indexOf(loads[i - 1].to),
    )
  )
    return 'Wagen für den ersten Halt an den Zugschluss stellen. Entferntestes Ziel hinter dem Pwg.';
  if (!loads.length) return null;
  return groupLimit(s, train, path, loads);
}
function groupLimit(
  s: GameState,
  train: ReturnType<typeof formationVehicles>,
  path: string[],
  loads: CargoOrder[],
) {
  const r = operatingRegion(s);
  if (
    train.filter((v) => v.kind === 'wagon').length >
    r.distribution.maxWagons + 1
  )
    return 'Zu viele Wagen für diese Übergabe.';
  const length = train.reduce(
    (n, v) => n + v.length + COUPLER_GAP,
    -COUPLER_GAP,
  );
  const items = loads.map((o) => ({
    to: o.to,
    wagon: s.vehicles[o.vehicleId],
  }));
  return receivingLimit(r, path, items, length);
}
type Call = NonNullable<TransferTrip['calls']>[number];
function itinerary(s: GameState, first: string, orders: CargoOrder[]) {
  const r = operatingRegion(s);
  const d = r.distribution;
  const stops = commonPath(
    d,
    orders.map((o) => o.to),
    first,
  )!;
  const route = [...stops, ...stops.slice(0, -1).reverse()];
  let time = s.time;
  return route.map((station, i) => {
    if (i) time += travelSeconds(r, route[i - 1], station, d.transferSpeed);
    const arrival = time;
    if (orders.some((o) => o.to === station)) time += d.wait;
    return { station, arrival, departure: time };
  });
}
function delayCalls(calls: Call[], delay: number) {
  for (const call of calls) {
    call.arrival += delay;
    call.departure += delay;
  }
}
function travel(s: GameState, trip: TransferTrip, c: Consist, index: number) {
  if (!index) return;
  const calls = trip.calls!,
    to = calls[index].station;
  const { meters } = segment(operatingRegion(s), calls[index - 1].station, to);
  const run = lineRun(s, c, meters, true, trip.formation.brakemen);
  driveOffstage(s, c, run, 'nach ' + industry(to, s).name);
}
function setAside(s: GameState, c: Consist, call: Call, group: CargoOrder[]) {
  if (!group.length) return;
  const ids = group.map((o) => o.vehicleId);
  const portal = portalById(s.network, c.offstage!);
  const status = 'Abgestellt · ' + industry(call.station, s).name;
  const cut = parked(
    'gruppe-' + s.nextId++,
    ids,
    portal.position.edgeId,
    0,
    status,
  );
  Object.assign(cut, offstageAt(portal, consistLength(s, cut)));
  c.vehicleIds = c.vehicleIds.filter((id) => !ids.includes(id));
  s.consists.push(cut);
  call.parked = cut.id;
}
function rejoin(s: GameState, c: Consist, call: Call) {
  if (!call.parked) return;
  const cut = s.consists.find((x) => x.id === call.parked)!;
  c.vehicleIds.push(...cut.vehicleIds);
  s.consists = s.consists.filter((x) => x !== cut);
  delete call.parked;
}
function serviceCall(
  s: GameState,
  trip: TransferTrip,
  orders: CargoOrder[],
  index: number,
) {
  const calls = trip.calls!,
    call = calls[index];
  const group = orders.filter((o) => o.to === call.station);
  const wait = group.length ? handOverLoads(s, call.station, group) : null;
  if (wait) return wait;
  const c = s.consists.find((c) => c.id === trip.consistId)!;
  travel(s, trip, c, index);
  for (const o of group) clearDeliveredOrder(s, o);
  if (index < Math.floor(calls.length / 2)) setAside(s, c, call, group);
  else {
    rejoin(s, c, calls[calls.length - 1 - index]);
    pickupAt(s, c, call.station);
  }
  updateTransports(s);
  delayCalls(calls.slice(index), s.time - call.arrival);
  trip.served = index + 1;
  return null;
}
function pickupAt(s: GameState, c: Consist, station: string) {
  for (const id of c.vehicleIds) {
    const v = s.vehicles[id];
    if (v.kind === 'wagon' && !v.orderId) loadAtNeighbour(s, v, station);
  }
}
export function deliverGroup(
  s: GameState,
  trip: TransferTrip,
  orders: CargoOrder[],
) {
  if (!isDistributor(s) || (!orders.length && !trip.calls))
    return handOverLoads(s, trip.neighbourId, orders);
  const calls = (trip.calls ??= itinerary(s, trip.neighbourId, orders));
  const index = trip.served ?? 0;
  const call = calls[index];
  if (call) {
    if (index && s.time < calls[index - 1].departure)
      return 'Wagenwechsel in ' + industry(calls[index - 1].station, s).name;
    if (s.time < call.arrival)
      return 'Unterwegs nach ' + industry(call.station, s).name;
    const wait = serviceCall(s, trip, orders, index);
    if (wait) return wait;
  }
  const current = calls[trip.served! - 1];
  if (s.time < current.departure || trip.served! < calls.length)
    return 'Wagenwechsel in ' + industry(current.station, s).name;
  return null;
}
