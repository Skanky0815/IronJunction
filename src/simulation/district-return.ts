import { operatingRegion } from '../levels/regions';
import { segment, travelSeconds } from '../levels/regions/network';
import type { DistrictTrain } from '../shared/district-freight';
import type { Consist, GameState, TransferTrip } from '../shared/types';
import { districtDuty } from './district-duty';
import { outboundLoads } from './region-transfer';
import { handOverLoads, clearDeliveredOrder } from './wagon-handover';
import { updateTransports } from './economy-transport';
import { emit } from './engine-events';
import { wearVehicles } from './engine-tick';
import { parkRemainder } from './transfer-return';
import { trainLabel } from './train-numbers';

export function arriveImport(s: GameState, trip: TransferTrip, c: Consist) {
  const t = districtDuty(s, trip.locomotiveId)!;
  t.arrived = s.time;
  c.movementMode = 'shunt';
  c.status = 'Dg ' + t.number + ' · zur Verteilung';
  s.region!.district!.next = s.time;
  emit(
    s,
    `Dg ${t.number} · ${t.wagons.length} Wagen. Zuglok abkuppeln und im Bw versorgen.`,
    'success',
  );
}

function onwardCalls(s: GameState, t: DistrictTrain) {
  const region = operatingRegion(s);
  const { importSpeed } = region.distribution;
  let time = s.time;
  return t.calls
    .slice(0, -1)
    .reverse()
    .map(({ station, name }, i, path) => {
      if (i)
        time += travelSeconds(
          region,
          path[i - 1].station,
          station,
          importSpeed,
        );
      return { station, name, time };
    });
}

function unload(s: GameState, c: Consist, station: string) {
  const orders = outboundLoads(s, c.vehicleIds).filter((o) => o.to === station);
  if (!orders.length) return null;
  const wait = handOverLoads(s, station, orders);
  if (wait) return wait;
  for (const o of orders) clearDeliveredOrder(s, o);
  updateTransports(s);
  return null;
}

function releaseImports(s: GameState, ids: string[]) {
  for (const t of s.region!.district!.trains)
    for (const w of t.wagons)
      if (w.vehicleId && ids.includes(w.vehicleId)) {
        w.delivered ??= s.time;
        delete w.vehicleId;
      }
  s.orders = s.orders.filter((order) => !ids.includes(order.vehicleId));
  for (const id of ids) {
    delete s.transfers.wagonDestinations[id];
    delete s.vehicles[id];
  }
}

function finishReturn(
  s: GameState,
  trip: TransferTrip,
  c: Consist,
  train: DistrictTrain,
) {
  const engine = trip.locomotiveId;
  const visiting = c.vehicleIds.filter(
    (id) => id === engine || id.startsWith('dg-'),
  );
  const local = c.vehicleIds.filter((id) => !visiting.includes(id));
  if (local.length) parkRemainder(s, trip, local);
  releaseImports(s, visiting);
  s.shunting = s.shunting.filter((o) => o.locomotiveId !== engine);
  s.transfers.trips = s.transfers.trips.filter((t) => t !== trip);
  s.consists = s.consists.filter((x) => x !== c);
  train.visit!.completed = s.time;
  emit(
    s,
    `${trainLabel(trip.train)} in ${train.calls[0].name} angekommen.`,
    'success',
  );
}

export function continueReturn(s: GameState, trip: TransferTrip, c: Consist) {
  const t = districtDuty(s, trip.locomotiveId)!;
  const visit = t.visit!;
  const calls = (visit.onward ??= onwardCalls(s, t));
  const index = visit.served ?? 0;
  const call = calls[index];
  if (s.time < call.time) return;
  const wait = unload(s, c, call.station);
  if (wait) {
    c.status = trip.waitReason = wait;
    return;
  }
  if (index) {
    const prev = calls[index - 1];
    const leg = segment(operatingRegion(s), prev.station, call.station);
    wearVehicles(s, c, leg.meters, call.time - prev.time);
  }
  visit.served = index + 1;
  if (index === calls.length - 1) return finishReturn(s, trip, c, t);
  const delay = s.time - call.time;
  for (const next of calls.slice(index)) next.time += delay;
  trip.waitReason = c.status = 'Unterwegs nach ' + calls[index + 1].name;
}
