import { operatingRegion, isDistributor } from '../../levels/regions';
import { regionalPassengers } from '../../simulation/regional-passengers';
import type { GameState } from '../../shared/types';
import { returnNumber } from '../../simulation/district-duty';
import type {
  DistrictTrain,
  DistrictWagon,
} from '../../shared/district-freight';
import type { RegionalReport } from '../../shared/linked-types';
import { relayPaths } from '../../simulation/branch-transfer';
import {
  deliveryRuns,
  transferEngine,
  type Delivery,
} from '../../simulation/district-deliveries';
import { freightSeconds } from '../../simulation/district-formation';
import { NEIGHBOURS } from '../../levels/network/rail-network';
import { clock } from '../app/derive';

export type Journey = RegionalReport & {
  manifest?: { engine?: string; wagons: DistrictWagon[] };
};
type Call = { station: string; time: number };

export function placeName(id: string) {
  return NEIGHBOURS[id]?.name ?? id;
}

function journey(
  now: number,
  calls: Call[],
  id: string,
  label: string,
  category: string,
): Journey | undefined {
  const i = calls.findIndex((c) => c.time > now);
  if (i < 1) return;
  const a = calls[i - 1],
    b = calls[i];
  return {
    id,
    label,
    category,
    from: a.station,
    to: b.station,
    fraction: (now - a.time) / (b.time - a.time),
    waiting: false,
    vehicles: [],
    route: calls.map((c) => placeName(c.station)).join(' → '),
    status: placeName(b.station) + ' an ' + clock(b.time),
  };
}

function calls(path: string[], end: number) {
  const stops = [{ station: path.at(-1)!, time: end }];
  for (let i = path.length - 2; i >= 0; i--) {
    const time = stops[0].time - freightSeconds(path[i], path[i + 1], 30);
    stops.unshift({ station: path[i], time });
  }
  return stops;
}

function delivery(s: GameState, run: Delivery): Journey | undefined {
  const now = s.time;
  const { calls, loads } = run;
  const index = calls.findIndex((c) => c.time > now);
  if (index < 1) return;
  const a = calls[index - 1],
    b = calls[index];
  const waiting = now < a.departure;
  const wagons = loads.filter((l) => l.wagon.due! > now).map((l) => l.wagon);
  return {
    id: 'ueb-' + loads[0].wagon.id,
    label: 'Üb ' + placeName(calls.at(-1)!.station),
    category: 'Übergabe',
    from: a.station,
    to: b.station,
    waiting,
    fraction: waiting ? 0 : (now - a.departure) / (b.time - a.departure),
    vehicles: [],
    manifest: { engine: transferEngine(operatingRegion(s)).model, wagons },
    route: calls.map((c) => placeName(c.station)).join(' → '),
    status: waiting
      ? 'Wagen absetzen in ' +
        placeName(a.station) +
        ' bis ' +
        clock(a.departure)
      : placeName(b.station) + ' an ' + clock(b.time),
  };
}

function districtReturn(s: GameState, t: DistrictTrain) {
  const visit = t.visit!;
  if (!visit.onward || visit.completed !== undefined) return;
  const label = 'Dg ' + returnNumber(s, t);
  const next = visit.onward[visit.served ?? 0];
  const waiting = next.time <= s.time;
  const trip = journey(
    waiting ? next.time : s.time,
    visit.onward,
    visit.locomotiveId,
    label,
    'Durchgangsgüterzug',
  );
  if (!trip) return;
  if (waiting) {
    const run = s.transfers.trips.find(
      (x) => x.locomotiveId === visit.locomotiveId,
    );
    trip.waiting = true;
    trip.status = run?.waitReason || 'Wartet in ' + next.name;
  }
  const c = s.consists.find((c) => c.vehicleIds.includes(visit.locomotiveId))!;
  return { ...trip, vehicles: c.vehicleIds.map((id) => s.vehicles[id]) };
}

function freight(s: GameState) {
  const trips: Journey[] = [];
  for (const train of (s.region?.district ?? s.linked?.freightRun?.district)
    ?.trains ?? []) {
    if (train.visit) {
      const back = districtReturn(s, train);
      if (back) trips.push(back);
      continue;
    }
    const id = 'dg-' + train.number + '-' + train.calls[0].time;
    const label = 'Dg ' + train.number;
    const category =
      operatingRegion(s).distribution.imports.find(
        (x) => x.number === train.number,
      )?.label ?? 'Durchgangsgüterzug';
    const trip = journey(s.time, train.calls, id, label, category);
    if (trip) trips.push({ ...trip, manifest: train });
  }
  const plan = s.region?.district ?? s.linked?.freightRun?.district;
  if (plan && !isDistributor(s))
    for (const run of deliveryRuns(plan, false, operatingRegion(s))) {
      if (run.loads.some((l) => l.wagon.transfer)) continue;
      const trip = delivery(s, run);
      if (trip) trips.push(trip);
    }
  return trips;
}

function feeder(s: GameState) {
  const r = s.linked?.freightRun?.relay;
  if (!r) return;
  const path = [r.from, ...relayPaths[r.from]];
  const trip = journey(
    s.time,
    calls(path, r.arrival),
    'relay-' + r.arrival,
    'Zubringer',
    'Wagen nach Lindenau',
  );
  if (trip) return { ...trip, vehicles: r.wagons.map((id) => s.vehicles[id]) };
}

function districtExpress(s: GameState) {
  const link = s.linked?.regional;
  if (!link || link.train.calls.length !== 6) return;
  const { train } = link;
  const [a, b, , , c, d] = train.calls;
  const [start, end] = c.departed !== undefined ? [c, d] : [a, b];
  if (start.departed === undefined || end.arrived !== undefined) return;
  const arrive = start.departed + end.arrival! - start.departure!;
  const stops = [
    { station: start.station, time: start.departed },
    { station: end.station, time: arrive },
  ];
  const trip = journey(
    s.time,
    stops,
    train.id,
    'D ' + train.number,
    'Schnellzug',
  );
  if (trip)
    return { ...trip, vehicles: s.linked?.plans?.[link.consistId] ?? [] };
}

function localDeliveries(s: GameState): Journey[] {
  return s.transfers.trips.flatMap((t) => {
    if (t.phase !== 'departed' || !t.calls) return [];
    const i = t.calls.findIndex((c) => c.arrival > s.time);
    if (i < 1) return [];
    const a = t.calls[i - 1],
      b = t.calls[i];
    const ids = s.consists.find((c) => c.id === t.consistId)?.vehicleIds ?? [];
    const waiting = s.time < a.departure;
    return [
      {
        id: 'weiter-' + t.id,
        label: t.train.category + ' ' + t.train.number,
        category: 'Übergabe',
        from: a.station,
        to: b.station,
        waiting,
        fraction: waiting
          ? 0
          : (s.time - a.departure) / (b.arrival - a.departure),
        status: waiting
          ? 'Wagen absetzen in ' + placeName(a.station)
          : 'Unterwegs nach ' + placeName(b.station),
        vehicles: ids.map((id) => s.vehicles[id]),
      },
    ];
  });
}
export function regionalJourneys(s: GameState): Journey[] {
  const trips: Journey[] = [
    ...(s.region ? regionalPassengers(s) : (s.linked?.reports ?? [])),
    ...freight(s),
    ...localDeliveries(s),
  ];
  for (const trip of [feeder(s), districtExpress(s)])
    if (trip) trips.push(trip);
  return trips;
}
