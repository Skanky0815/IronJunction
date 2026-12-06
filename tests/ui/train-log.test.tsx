import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import type { TimetableEntry } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { renderShell } from './harness';

const entry = (
  number: number,
  times: Partial<TimetableEntry>,
): TimetableEntry => ({
  service: 'passenger',
  number,
  category: 'P',
  plannedArrival: null,
  plannedDeparture: null,
  arrival: null,
  departure: null,
  stamped: null,
  ...times,
});

function openLog(entries: TimetableEntry[]) {
  const state = createWorld();
  state.time = 9 * 3600;
  state.timetable.entries = entries;
  renderShell(state);
  fireEvent.click(screen.getByRole('button', { name: 'Fahrplan' }));
  const log = screen.getByRole('region', { name: 'Zugmeldebuch' });
  return (number: number) =>
    within(log)
      .getAllByRole('row')
      .find((r) => r.querySelector('th')?.textContent === String(number))!;
}

const lateCells = (row: HTMLElement) =>
  [...row.querySelectorAll('td.late')].map((c) => c.textContent);

describe('Zugmeldebuch', () => {
  it('marks a late departure but leaves the punctual arrival neutral', () => {
    const row = openLog([
      entry(41, {
        plannedArrival: 8 * 3600,
        arrival: 8 * 3600 + 30,
        plannedDeparture: 8 * 3600 + 120,
        departure: 8 * 3600 + 300,
      }),
    ])(41);
    expect(lateCells(row)).toEqual(['08:05 +3 Min.', '+3 Min.']);
  });

  it('marks both times of a late train and nothing on a punctual one', () => {
    const at = openLog([
      entry(43, {
        plannedArrival: 8 * 3600,
        arrival: 8 * 3600 + 600,
        plannedDeparture: 8 * 3600 + 120,
        departure: 8 * 3600 + 720,
      }),
      entry(45, {
        plannedArrival: 8 * 3600,
        arrival: 8 * 3600,
        plannedDeparture: 8 * 3600 + 60,
        departure: 8 * 3600 + 60,
      }),
      entry(47, { arrival: 8 * 3600, departure: 8 * 3600 + 900 }),
    ]);
    expect(lateCells(at(43))).toEqual([
      '08:10 +10 Min.',
      '08:12 +10 Min.',
      '+10 Min.',
    ]);
    expect(lateCells(at(45))).toEqual([]);
    expect(at(45).textContent).toContain('pünktlich');
    expect(lateCells(at(47))).toEqual([]);
  });
});
