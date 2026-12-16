import type { GameState } from '../shared/types';
import { emit } from './engine-events';
import { book, settleUpkeep } from './ledger';
import { NIGHT_FEE, ownVehicle } from './prices';
import { freightWho } from './freight-phases';
import { trainLabel } from './train-numbers';
import { trainName } from './neighbours';
import { produceOvernight } from './night-production';
import { clearNight } from './day-end-reset';
import { forgetOpenStamps } from './stamp-deadline';
import {
  REGULAR_SERVICES,
  regularLabel,
  restartServices,
} from './day-end-services';
import { dayOf, inServiceHours, nextServiceStart } from './service-day';

const FREIGHT_IDLE = ['scheduled', 'waiting', 'complete'];

function waitingOffstage(s: GameState, consistId: string) {
  return (
    s.consists.some((c) => c.id === consistId && c.offstage) &&
    !s.lineBlocks.some((b) => b.trains.some((t) => t.consistId === consistId))
  );
}

export function dayEndBlockers(s: GameState) {
  const trains = REGULAR_SERVICES.filter(
    (k) => s[k] && s[k].phase !== 'scheduled',
  ).map((k) => regularLabel(s, k));
  if (
    s.freight &&
    !FREIGHT_IDLE.includes(s.freight.phase) &&
    !(
      s.freight.phase === 'departing' && waitingOffstage(s, s.freight.consistId)
    )
  )
    trains.push(freightWho(s));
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

export function nightFee(s: GameState) {
  const count = Object.values(s.vehicles).filter(
    (v) => v.kind === 'locomotive' && ownVehicle(v),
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

export function dayEndReason(s: GameState) {
  if (inServiceHours(s.time)) return 'Dienstende erst ab 21:00 Uhr.';
  const trains = dayEndBlockers(s);
  if (!trains.length) return null;
  return `Dienstende erst, wenn kein Zug mehr auf der Strecke oder in der Einfahrt ist. Noch unterwegs: ${trains.join(', ')}.`;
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
  s.trainNumbers = {
    day: dayOf(s.time),
    passenger: 0,
    freight: 0,
    express: 0,
    rapid: 0,
    goods: 0,
    special: 0,
  };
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
