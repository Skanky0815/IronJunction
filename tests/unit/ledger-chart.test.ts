import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { book } from '../../src/simulation/ledger';
import { validateSave } from '../../src/persistence/save';
import {
  chartPeriods,
  hourLabel,
  niceMax,
} from '../../src/ui/ledger/chart-data';

describe('Einnahmen und Ausgaben je Stunde', () => {
  it('sums bookings per operating hour and keeps them in the save', () => {
    const s = createWorld();
    book(s, 'Zugleistung', 18, 'P 1');
    book(s, 'Wasser', -2.4, 'Wasser');
    s.time += 3600;
    book(s, 'Fracht', 60, 'Schotter');
    const [first, second] = s.ledger.hours;
    expect(first).toEqual({
      period: Math.floor((s.time - 3600) / 3600),
      income: 18,
      expenses: 2.4,
    });
    expect(second.income).toBe(60);
    expect(s.ledger.days.at(-1)).toMatchObject({ income: 78, expenses: 2.4 });
    s.ledger.upkeepAt = Math.floor(s.time / 3600) * 3600 + 3600;
    expect(validateSave(s)).toEqual(s);
  });

  it('fills the last 24 hours with empty hours up to now', () => {
    const s = createWorld();
    book(s, 'Fracht', 60, 'Schotter');
    const hours = chartPeriods(s, 'hours');
    expect(hours).toHaveLength(24);
    expect(hours.at(-1)).toMatchObject({ income: 60, expenses: 0 });
    expect(hours[0]).toMatchObject({ income: 0, expenses: 0 });
    expect(hours.at(-1)!.period - hours[0].period).toBe(23);
    const days = chartPeriods(s, 'days');
    expect(days).toHaveLength(14);
    expect(days.at(-1)).toMatchObject({ income: 60 });
  });

  it('rounds the axis to a clean maximum and labels hours on the clock', () => {
    expect(niceMax(0)).toBe(4);
    expect(niceMax(7.27)).toBe(8);
    expect(niceMax(18)).toBe(20);
    expect(niceMax(61)).toBe(80);
    expect(niceMax(230)).toBe(400);
    expect(niceMax(0.3)).toBe(0.4);
    expect(hourLabel(32)).toBe('08:00');
  });
});
