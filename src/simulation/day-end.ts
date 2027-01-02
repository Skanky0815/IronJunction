import { idleDemand } from './demand-traffic';
import { initialTrainNumbers } from './service-start';
import { withinDispatchWindow } from './dispatch-due';
import { operatingRuns, type OperatingRun } from './operating-runs';
import type { GameState } from '../shared/types';
import { emit } from './engine-events';
import { book, settleUpkeep } from './ledger';
import { NIGHT_FEE, ownVehicle } from './prices';
import { freightWho } from './freight-phases';
import { linkedTrainAt } from './timetable';
import { trainLabel } from './train-numbers';
import { trainName } from './neighbours';
import { produceOvernight } from './night-production';
import { clearNight } from './day-end-reset';
import { forgetOpenStamps } from './stamp-deadline';
import { regularLabel, restartServices } from './day-end-services';
import { clock } from './special-trains';
import { lineFor } from './train-services';
import { DAY, dayOf, inServiceHours, nextServiceStart } from './service-day';

const FREIGHT_IDLE = ['scheduled', 'waiting', 'complete'];

function waitingOffstage(s: GameState, consistId: string) {
  return (
    s.consists.some((c) => c.id === consistId && c.offstage) &&
    !s.lineBlocks.some((b) => b.trains.some((t) => t.consistId === consistId))
  );
}

function activeRun(s: GameState, trip: OperatingRun) {
  if (
    trip.phase === 'scheduled' ||
    trip.phase === 'stabled' ||
    (trip.kind === 'slot' && trip.phase === 'boarding' && trip.run.terminates)
  )
    return false;
  if (trip.kind === 'transfer')
    return (
      !FREIGHT_IDLE.includes(trip.phase) &&
      !(trip.phase === 'departing' && waitingOffstage(s, trip.consistId))
    );
  if (trip.kind !== 'manual') return true;
  const c = s.consists.find((c) => c.id === trip.consistId)!;
  return (
    (c.movementMode === 'train' && !!(c.speed || c.target || c.journey)) ||
    s.lineBlocks.some((l) => l.trains.some((t) => t.consistId === c.id))
  );
}
export function runLabel(s: GameState, trip: OperatingRun) {
  switch (trip.kind) {
    case 'dispatch':
      return regularLabel(s, trip.key, trip.consistId);
    case 'manual':
      return trip.guide.inbound;
    case 'transfer':
      return freightWho(s);
    case 'slot':
      return trainName(s, trip.consistId);
  }
}
export function activeRuns(s: GameState) {
  return operatingRuns(s).filter((trip) => activeRun(s, trip));
}
export function runningTrains(s: GameState) {
  const trains = activeRuns(s).map((trip) => runLabel(s, trip));
  for (const trip of s.transfers.trips)
    if (
      trip.phase !== 'ordered' &&
      trip.phase !== 'arrived' &&
      !(
        trip.draft &&
        trip.phase === 'returning' &&
        !trip.returnDeparted &&
        waitingOffstage(s, trip.consistId)
      ) &&
      !(trip.phase === 'departed' && waitingOffstage(s, trip.consistId))
    )
      trains.push(trainLabel(trip.train));
  for (const line of s.lineBlocks)
    for (const t of line.trains)
      if (t.direction === 'inbound') trains.push(trainName(s, t.consistId));
  return [...new Set(trains)];
}

function pendingTrains(s: GameState) {
  if (inServiceHours(s.time)) return [];
  const morning = nextServiceStart(s.time);
  return operatingRuns(s)
    .flatMap((r) => {
      if (r.phase !== 'scheduled') return [];
      if (idleDemand(s, r.consistId)) return [];
      if (
        r.kind === 'dispatch' &&
        r.run.enabled &&
        withinDispatchWindow(s, r.run)
      ) {
        const due = r.run.nextDue;
        const planned = linkedTrainAt(s, r.service, r.consistId, due);
        return [{ label: trainLabel(planned) || runLabel(s, r), due }];
      }
      if (
        r.kind !== 'slot' ||
        r.run.slot < morning - DAY ||
        r.run.slot >= morning
      )
        return [];
      const category = lineFor(s, r.service).category;
      return [
        { label: trainLabel({ category, number: r.run.number }), due: r.due },
      ];
    })
    .sort((a, b) => a.due - b.due)
    .map(({ label, due }) => label + ' (Start ' + clock(due) + ' Uhr)');
}

export function dayEndStatus(s: GameState) {
  return { running: runningTrains(s), pending: pendingTrains(s) };
}

export function dayEndBlockers(s: GameState) {
  const { running, pending } = dayEndStatus(s);
  return [...running, ...pending];
}

export function nightFee(s: GameState) {
  const count = Object.values(s.vehicles).filter(
    (v) => v.kind === 'locomotive' && ownVehicle(v) && !v.loan,
  ).length;
  return { count, amount: count * NIGHT_FEE };
}

export function daySummary(s: GameState) {
  const day = s.ledger.days.find((d) => d.period === dayOf(s.time)),
    income = day?.income ?? 0,
    expenses = day?.expenses ?? 0,
    fee = nightFee(s).amount;
  return { income, expenses, fee, result: income - expenses - fee };
}

export function dayEndReason(s: GameState, status = dayEndStatus(s)) {
  if (inServiceHours(s.time)) return 'Dienstende erst ab 21:00 Uhr.';
  if (s.turntable && s.turntable.angle !== s.turntable.target)
    return 'Die Drehscheibe dreht noch.';
  const { running, pending } = status;
  if (!running.length && !pending.length) return null;
  return [
    running.length && `Noch unterwegs: ${running.join(', ')}.`,
    pending.length && `Noch geplant: ${pending.join(', ')}.`,
  ]
    .filter(Boolean)
    .join(' ');
}

function closeBooks(s: GameState) {
  forgetOpenStamps(s);
  if (s.ledger.upkeepDue > 0) settleUpkeep(s);
  const fee = nightFee(s);
  const locomotives = fee.count === 1 ? 'Lok' : 'Loks';
  book(
    s,
    'Unterhalt',
    -fee.amount,
    `Nachtpauschale · ${fee.count} ${locomotives}`,
  );
}

function openBooks(s: GameState) {
  s.ledger.upkeepDue = 0;
  s.trainNumbers = initialTrainNumbers(s.time);
}

export function endServiceDay(s: GameState) {
  const reason = dayEndReason(s);
  if (reason) throw Error(reason);
  changeServiceDay(s);
}

export function changeServiceDay(s: GameState) {
  const from = s.time;
  closeBooks(s);
  clearNight(s);
  s.time = nextServiceStart(from);
  produceOvernight(s, from, s.time);
  restartServices(s);

  openBooks(s);
  emit(s, `Tag ${dayOf(s.time) + 1}: Dienstbeginn 08:00 Uhr.`, 'success');
}
