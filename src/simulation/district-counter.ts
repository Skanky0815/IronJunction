import type { GameState, Consist } from '../shared/types';
import type { DistrictStates } from '../shared/district';
import type { WesthafenRun } from '../shared/westhafen-run';
import {
  CROSSING_TIMES,
  counterTrainNumber,
  nextCrossingDue,
} from './passenger-crossings';
import { dayOf, DAY } from './service-day';
import { offstageAt, portalById } from './portals';
import { consistLength, occupancy } from './track';

function crossing(r: WesthafenRun, slot: number): WesthafenRun {
  return {
    ...r,
    slot,
    number: counterTrainNumber(slot),
    arrival: slot - 180,
    due: slot - 180,
    departure: slot,
    ready: 0,
    phase: 'scheduled',
    waitReason: '',
  };
}

export function startCounter({ falkenried: f, westhafen: w }: DistrictStates) {
  const p = f.counterPassenger!;
  const c = structuredClone(f.consists.find((c) => c.id === p.consistId)!);
  for (const id of c.vehicleIds)
    w.vehicles[id] = structuredClone(f.vehicles[id]);
  Object.assign(
    c,
    offstageAt(portalById(w.network, 'east-out'), consistLength(w, c)),
  );
  w.consists.push(c);
  const r = w.westhafenRuns!.find((r) => r.service === 'passenger')!;
  w.westhafenRuns!.push(
    crossing(
      {
        ...r,
        counter: true,
        consistId: c.id,
        track: 'p4',
        actual: {},
        stops: {},
        arrivals: {},
      },
      p.nextDue,
    ),
  );
}

export function counterDay(s: GameState, r: WesthafenRun) {
  return CROSSING_TIMES.map((time) => {
    const slot = dayOf(s.time) * DAY + time;
    return r.slot === slot ? r : crossing(r, slot);
  });
}

export function resetCounter(c: Consist, r: WesthafenRun, time: number) {
  delete c.train;
  Object.assign(r, crossing(r, nextCrossingDue(time)));
  r.visit++;
}

export function stageCounter(s: GameState, r: WesthafenRun, c: Consist) {
  if (
    occupancy(s).some((p) => p.edgeId === 'p4') ||
    [...s.reservations, ...s.preparedRoutes.map((p) => p.reservation)].some(
      (x) => x.sections.some((p) => p.edgeId === 'p4'),
    )
  )
    throw Error('Gleis P4 für den Gegenzug freihalten.');
  const head = consistLength(s, c) + 20;
  if (head > s.network.edges.p4.geometry.length)
    throw Error('Gegenzug zu lang für P4.');
  delete c.offstage;
  c.path = [{ edgeId: 'p4', direction: 1 }];
  c.head = head;
  c.train = { category: 'P', number: r.number };
  c.status = 'Einstieg Richtung Falkenried';
  r.phase = 'boarding';
  r.ready = r.departure;
}
