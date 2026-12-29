import type {
  GameState,
  Ledger,
  LedgerCategory,
  LedgerEntry,
  LedgerPeriod,
} from '../shared/types';
import { CATEGORIES, START_BALANCE, ownVehicle, roundMark } from './prices';

export const MAX_LEDGER_ENTRIES = 300;
export const MAX_LEDGER_HOURS = 48;
export const MAX_LEDGER_DAYS = 14;

function emptyTotals() {
  return Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<
    LedgerCategory,
    number
  >;
}

export function initialLedger(): Ledger {
  return {
    balance: START_BALANCE,
    totals: emptyTotals(),
    entries: [],
    nextId: 1,
    upkeepDue: 0,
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
    .filter((v) => ownVehicle(v) && !v.loan)
    .reduce((sum, v) => sum + v.operatingCost, 0);
}

export function settleUpkeep(s: GameState) {
  const l = s.ledger,
    count = Object.values(s.vehicles).filter(
      (v) => ownVehicle(v) && !v.loan,
    ).length;
  book(
    s,
    'Unterhalt',
    -l.upkeepDue,
    `Fahrzeugunterhalt · ${count} eigene Fahrzeuge`,
  );
  l.upkeepDue = 0;
}

export function tickLedger(s: GameState, dt: number) {
  s.ledger.upkeepDue += (upkeepRate(s) * dt) / 86400;
}
