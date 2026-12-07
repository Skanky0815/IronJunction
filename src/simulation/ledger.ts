import type {
  GameState,
  Ledger,
  LedgerCategory,
  LedgerEntry,
  LedgerPeriod,
} from '../shared/types';
import { freeCapacity, storeState, transfer } from './economy-state';
import { emit } from './engine-events';
import {
  CATEGORIES,
  COAL_DELIVERY_TIME,
  COAL_LOTS,
  COAL_PRICE,
  START_BALANCE,
  UPKEEP_INTERVAL,
  ownVehicle,
  roundMark,
} from './prices';

export const MAX_LEDGER_ENTRIES = 300;
export const MAX_LEDGER_HOURS = 48;
export const MAX_LEDGER_DAYS = 14;

function emptyTotals() {
  return Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<
    LedgerCategory,
    number
  >;
}

export function nextUpkeepAt(time: number) {
  return (Math.floor(time / UPKEEP_INTERVAL) + 1) * UPKEEP_INTERVAL;
}

export function initialLedger(time: number): Ledger {
  return {
    balance: START_BALANCE,
    totals: emptyTotals(),
    entries: [],
    nextId: 1,
    upkeepDue: 0,
    upkeepAt: nextUpkeepAt(time),
    coalDeliveries: [],
    hours: [],
    days: [],
  };
}

export function booked(s: GameState, category: LedgerCategory, ref: string) {
  return s.ledger.entries.some((e) => e.ref === ref && e.category === category);
}

export function book(
  s: GameState,
  category: LedgerCategory,
  amount: number,
  text: string,
  ref: string | null = null,
): LedgerEntry | null {
  const l = s.ledger,
    value = roundMark(amount);
  if (Math.abs(value) < 0.005 || (ref && booked(s, category, ref))) return null;
  const entry = {
    id: l.nextId++,
    time: s.time,
    amount: value,
    category,
    text,
    ref,
  };
  l.balance = roundMark(l.balance + value);
  l.totals[category] = roundMark(l.totals[category] + value);
  l.entries.push(entry);
  addToPeriods(l, s.time, value);
  l.entries = l.entries.slice(-MAX_LEDGER_ENTRIES);
  return entry;
}

function addToPeriod(
  periods: LedgerPeriod[],
  period: number,
  value: number,
  max: number,
) {
  let bucket = periods.at(-1);
  if (bucket?.period !== period) {
    bucket = { period, income: 0, expenses: 0 };
    periods.push(bucket);
  }
  if (value > 0) bucket.income = roundMark(bucket.income + value);
  else bucket.expenses = roundMark(bucket.expenses - value);
  return periods.slice(-max);
}

function addToPeriods(l: Ledger, time: number, value: number) {
  l.hours = addToPeriod(
    l.hours,
    Math.floor(time / 3600),
    value,
    MAX_LEDGER_HOURS,
  );
  l.days = addToPeriod(
    l.days,
    Math.floor(time / 86400),
    value,
    MAX_LEDGER_DAYS,
  );
}

export function upkeepRate(s: GameState) {
  return Object.values(s.vehicles)
    .filter(ownVehicle)
    .reduce((sum, v) => sum + v.operatingCost, 0);
}

export function settleUpkeep(s: GameState) {
  const l = s.ledger,
    count = Object.values(s.vehicles).filter(ownVehicle).length;
  book(
    s,
    'Unterhalt',
    -l.upkeepDue,
    `Fahrzeugunterhalt · ${count} eigene Fahrzeuge`,
  );
  l.upkeepDue = 0;
  l.upkeepAt += UPKEEP_INTERVAL;
}

function receiveCoal(s: GameState) {
  const l = s.ledger;
  for (const d of l.coalDeliveries.filter((d) => d.dueAt <= s.time + 1e-9)) {
    transfer(storeState(s, 'bw', 'Kohle')!, d.amount);
    emit(s, `Kohlelieferung: ${d.amount} t im Bw eingetroffen.`, 'success');
  }
  l.coalDeliveries = l.coalDeliveries.filter((d) => d.dueAt > s.time + 1e-9);
}

export function tickLedger(s: GameState, dt: number) {
  s.ledger.upkeepDue += (upkeepRate(s) * dt) / 86400;
  if (s.time + 1e-9 >= s.ledger.upkeepAt) settleUpkeep(s);
  receiveCoal(s);
}

export function coalOrderReason(s: GameState, amount: number) {
  if (!COAL_LOTS.includes(amount as (typeof COAL_LOTS)[number]))
    return 'Unbekannte Liefermenge.';
  if (freeCapacity(s, 'bw', 'Kohle') + 1e-6 < amount)
    return 'Kohlebansen im Bw hat nicht genug freien Platz.';
  if (s.ledger.balance < amount * COAL_PRICE.delivered)
    return 'Kassenbestand reicht nicht.';
  return null;
}

export function orderCoal(s: GameState, amount: number) {
  const reason = coalOrderReason(s, amount);
  if (reason) throw Error(reason);
  const l = s.ledger;
  const delivery = { id: l.nextId, amount, dueAt: s.time + COAL_DELIVERY_TIME };
  book(
    s,
    'Kohle',
    -amount * COAL_PRICE.delivered,
    `Kohle frei Bw bestellt: ${amount} t`,
    `kohle:${delivery.id}`,
  );
  l.coalDeliveries.push(delivery);
  emit(s, `${amount} t Kohle bestellt. Lieferung in zwei Stunden.`);
}

export function pendingCoal(s: GameState) {
  return s.ledger.coalDeliveries.reduce((sum, d) => sum + d.amount, 0);
}
