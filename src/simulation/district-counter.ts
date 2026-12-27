import { scheduledStop } from './passenger-exchange';
import {
  counterPlatform,
  counterServices,
  counterTrainNumber,
  nextCrossingDue,
} from './counter-plan';
import { lineFor } from './train-services';
import { neighbourAtPortal } from './neighbours';
import type { GameState, Consist } from '../shared/types';
import { createCounter } from './passenger-crossings';
import type { ScheduledRun } from '../shared/scheduled-run';
import { dayOf, DAY } from './service-day';
import { consistLength, occupancy } from './track';

function crossing(s: GameState, r: ScheduledRun, slot: number): ScheduledRun {
  const due = slot - counterPlatform(s).lead;
  return {
    ...r,
    slot,
    number: counterTrainNumber(slot, s),
    arrival: due,
    due,
    departure: slot,
    ready: 0,
    phase: 'scheduled',
    waitReason: '',
  };
}

export function startCounter(w: GameState, train: Consist) {
  const r = w.scheduledRuns!.find((r) => r.consistId === train.id)!;
  const created = createCounter(w, train);
  if (!created) return;
  const { train: c, portal, nextDue } = created;
  w.scheduledRuns!.push(
    crossing(
      w,
      {
        ...r,
        counter: true,
        consistId: c.id,
        track: counterPlatform(w).track,
        exit: portal.id,
        actual: {},
        stops: {},
        arrivals: {},
      },
      nextDue,
    ),
  );
}

export function counterDay(s: GameState, r: ScheduledRun) {
  return counterServices(s).map(({ at: time }) => {
    const slot = dayOf(s.time) * DAY + time;
    return r.slot === slot ? r : crossing(s, r, slot);
  });
}

export function resetCounter(
  s: GameState,
  c: Consist,
  r: ScheduledRun,
  time: number,
) {
  delete c.train;
  Object.assign(r, crossing(s, r, nextCrossingDue(time, s)));
  r.visit++;
}

export function stageCounter(s: GameState, r: ScheduledRun, c: Consist) {
  if (!c.vehicleIds.length) {
    r.waitReason = 'Wartet auf den Rücklauf des Gegenzugs.';
    return;
  }
  r.waitReason = '';
  if (
    occupancy(s).some((p) => p.edgeId === r.track) ||
    [...s.reservations, ...s.preparedRoutes.map((p) => p.reservation)].some(
      (x) => x.sections.some((p) => p.edgeId === r.track),
    )
  )
    throw Error(
      'Gleis ' + r.track.toUpperCase() + ' für den Gegenzug freihalten.',
    );
  const { direction, offset } = counterPlatform(s);
  const head = consistLength(s, c) + offset;
  if (head > s.network.edges[r.track].geometry.length)
    throw Error('Gegenzug zu lang für ' + r.track.toUpperCase() + '.');
  delete c.offstage;
  c.path = [{ edgeId: r.track, direction }];
  c.head = head;
  c.train = { category: lineFor(s, 'passenger').category, number: r.number };
  c.status = 'Einstieg Richtung ' + neighbourAtPortal(s.network, r.exit).name;
  r.phase = 'boarding';
  r.ready = s.time + scheduledStop(s, c, r);
}
