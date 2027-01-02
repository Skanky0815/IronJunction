import { isDistributor } from '../levels/regions';
import type { DistrictTrain } from '../shared/district-freight';
import type { GameState, TransferTrip } from '../shared/types';
import { districtDuty, returnNumber } from '../simulation/district-duty';
import { importEngine } from '../simulation/port-imports';
import { wagonClass } from '../simulation/wagon-classes';

export function visitingEngines(s: GameState) {
  if (!isDistributor(s)) return {};
  return Object.fromEntries(
    (s.region?.district?.trains ?? []).flatMap((t) => {
      if (!t.visit || t.visit.completed !== undefined) return [];
      const engine = importEngine(t);
      return [[engine.id, engine]];
    }),
  );
}

export function cargoInTransit(s: GameState) {
  const through = [
    ...(s.region?.dispatch?.visit?.through ?? []),
    ...(s.region?.loads ?? []).map((w) => w.vehicleId),
  ];
  if (!isDistributor(s)) return through;
  return through.concat(
    s.region!.district!.trains.flatMap((t) =>
      t.wagons.flatMap((w) => {
        if (!w.vehicleId || w.transport || w.delivered !== undefined) return [];
        const v = s.vehicles[w.vehicleId];
        if (
          !v ||
          v.load !== w.amount ||
          v.cargo !== w.commodity ||
          v.orderId !== null
        )
          throw Error('Einfuhrladung stimmt nicht mit dem Wagen überein.');
        return [v.id];
      }),
    ),
  );
}

export function validDistrictTrip(s: GameState, trip: TransferTrip) {
  const t = districtDuty(s, trip.locomotiveId);
  if (!t) return trip.train.category === 'Üb' || trip.train.category === 'Lz';
  const c = s.consists.find((x) => x.id === trip.consistId);
  const inbound = t.arrived === undefined;
  const number = inbound ? t.number : returnNumber(s, t);
  if (
    trip.train.category !== 'Dg' ||
    trip.train.number !== number ||
    c?.train?.category !== 'Dg' ||
    c.train.number !== number ||
    trip.draft ||
    trip.neighbourId !== t.calls.at(-2)!.station ||
    trip.calls
  )
    return false;
  if (!inbound) return trip.phase === 'ordered' || trip.phase === 'departed';
  const [engine, van, ...cars] = c.vehicleIds;
  return (
    (trip.phase === 'returning' || trip.phase === 'entering') &&
    engine === trip.locomotiveId &&
    van === 'dg-' + t.number + '-' + t.calls[0].time + '-0' &&
    wagonClass(s.vehicles[van]?.model)?.key === 'pwg' &&
    cars.length === t.wagons.length &&
    t.wagons.every(
      (w, i) => w.vehicleId === cars[i] && !w.transport && !w.destination,
    )
  );
}

function validOnward(s: GameState, t: DistrictTrain) {
  const v = t.visit!;
  if (!v.onward) return v.served === undefined && v.completed === undefined;
  const path = t.calls.slice(0, -1).reverse();
  const served = v.served ?? 0;
  return (
    v.departure !== undefined &&
    Array.isArray(v.onward) &&
    v.onward.length === path.length &&
    Number.isInteger(served) &&
    served >= 0 &&
    served <= path.length &&
    (served === path.length) === (v.completed !== undefined) &&
    v.onward.every(
      (c, i) =>
        c.station === path[i].station &&
        c.name === path[i].name &&
        Number.isFinite(c.time) &&
        c.time >= (v.onward![i - 1]?.time ?? v.departure!) &&
        (i >= served || c.time <= s.time),
    )
  );
}

export function validateVisit(s: GameState, t: DistrictTrain) {
  const v = t.visit;
  if (!isDistributor(s) && v === undefined) return;
  if (!v && t.arrived === undefined && t.wagons.every((w) => !w.vehicleId))
    return;
  if (
    !isDistributor(s) ||
    !v ||
    v.locomotiveId !== importEngine(t).id ||
    typeof v.coal !== 'boolean' ||
    typeof v.water !== 'boolean' ||
    !validOnward(s, t) ||
    (t.arrived === undefined && (v.coal || v.water)) ||
    t.wagons.some((w) => !w.vehicleId && w.delivered === undefined)
  )
    throw Error('Ungültiger Dg-Umlauf.');
  const trip = s.transfers.trips.find((x) => x.locomotiveId === v.locomotiveId);
  const done = v.completed !== undefined;
  if (
    !!s.vehicles[v.locomotiveId] === done ||
    (t.arrived === undefined && !trip) ||
    (!done && (trip?.phase === 'departed') !== (v.departure !== undefined)) ||
    (trip && !validDistrictTrip(s, trip)) ||
    !visitTimes(s, t)
  )
    throw Error('Lok und Fahrt des Dg passen nicht zusammen.');
}

function visitTimes(s: GameState, t: DistrictTrain) {
  const v = t.visit!;
  let last = t.calls.at(-2)!.time;
  for (const time of [t.arrived, v.departure, v.completed]) {
    if (
      time !== undefined &&
      (!Number.isFinite(time) || time < last || time > s.time)
    )
      return false;
    last = time ?? Infinity;
  }
  return true;
}
