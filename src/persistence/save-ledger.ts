import type { GameState, LedgerEntry, LedgerPeriod } from '../shared/types';
import {
  MAX_LEDGER_DAYS,
  MAX_LEDGER_ENTRIES,
  MAX_LEDGER_HOURS,
} from '../simulation/ledger';
import {
  CATEGORIES,
  COAL_DELIVERY_TIME,
  COAL_LOTS,
  INCOME,
  START_BALANCE,
  UPKEEP_INTERVAL,
} from '../simulation/prices';
import { shape } from './save-shape';

const ledgerTemplate = {
  balance: 0,
  totals: Object.fromEntries(CATEGORIES.map((c) => [c, 0])),
  entries: [{ id: 0, time: 0, amount: 0, category: '', text: '' }],
  nextId: 0,
  upkeepDue: 0,
  upkeepAt: 0,
  coalDeliveries: [{ id: 0, amount: 0, dueAt: 0 }],
  hours: [{ period: 0, income: 0, expenses: 0 }],
  days: [{ period: 0, income: 0, expenses: 0 }],
};

function invalidEntry(s: GameState, e: LedgerEntry, i: number) {
  const before = s.ledger.entries[i - 1];
  return (
    !CATEGORIES.includes(e.category) ||
    (e.ref !== null && typeof e.ref !== 'string') ||
    !Number.isInteger(e.id) ||
    e.id < 1 ||
    e.id >= s.ledger.nextId ||
    e.time > s.time ||
    (before && (before.id >= e.id || before.time > e.time)) ||
    e.amount === 0 ||
    INCOME.includes(e.category) !== e.amount > 0
  );
}

function balanced(s: GameState) {
  const l = s.ledger;
  const sum = Object.values(l.totals).reduce((a, b) => a + b, START_BALANCE);
  return (
    Math.abs(sum - l.balance) < 0.01 &&
    CATEGORIES.every((c) =>
      INCOME.includes(c) ? l.totals[c] >= 0 : l.totals[c] <= 0,
    )
  );
}

function validDeliveries(s: GameState) {
  return s.ledger.coalDeliveries.every(
    (d) =>
      COAL_LOTS.includes(d.amount as (typeof COAL_LOTS)[number]) &&
      Number.isInteger(d.id) &&
      d.id < s.ledger.nextId &&
      d.dueAt > s.time &&
      d.dueAt <= s.time + COAL_DELIVERY_TIME + 1e-6,
  );
}

function validPeriods(periods: LedgerPeriod[], now: number, max: number) {
  return (
    periods.length <= max &&
    periods.every(
      (h, i, all) =>
        Number.isInteger(h.period) &&
        h.period <= now &&
        (i === 0 || all[i - 1].period < h.period) &&
        h.income >= 0 &&
        h.expenses >= 0,
    )
  );
}

function validHistory(s: GameState) {
  const l = s.ledger;
  return (
    validPeriods(l.hours, Math.floor(s.time / 3600), MAX_LEDGER_HOURS) &&
    validPeriods(l.days, Math.floor(s.time / 86400), MAX_LEDGER_DAYS)
  );
}

function validUpkeep(s: GameState) {
  const l = s.ledger;
  return (
    l.upkeepDue >= 0 &&
    l.upkeepAt > s.time &&
    l.upkeepAt <= s.time + UPKEEP_INTERVAL + 1e-6
  );
}

export function validateLedger(s: GameState) {
  const l = s.ledger;
  if (
    !shape(l, ledgerTemplate) ||
    !Number.isInteger(l.nextId) ||
    l.entries.length > MAX_LEDGER_ENTRIES ||
    l.entries.some((e, i) => invalidEntry(s, e, i)) ||
    !balanced(s) ||
    !validDeliveries(s) ||
    !validUpkeep(s) ||
    !validHistory(s)
  )
    throw Error('Ungültiges Kassenbuch.');
}
