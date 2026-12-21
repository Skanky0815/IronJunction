import { westhafen } from '../../src/simulation/westhafen';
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
  stampable: null,
  stampPenalty: null,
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

  it('shows the stamp deadline and the penalty state', () => {
    const at = openLog([
      entry(51, { arrival: 8 * 3600 + 3000, departure: 8 * 3600 + 3000 }),
      entry(53, { arrival: 8 * 3600 + 1800, departure: 8 * 3600 + 1800 }),
      entry(55, {
        arrival: 8 * 3600,
        departure: 8 * 3600,
        stamped: 8 * 3600 + 1800,
        stampPenalty: 'late',
      }),
      entry(57, {
        arrival: 7 * 3600,
        departure: 7 * 3600,
        stampable: 7 * 3600,
        stampPenalty: 'forgotten',
      }),
    ]);
    const note = (row: HTMLElement) =>
      row.querySelector('.log-stamp-note')?.textContent;
    expect(note(at(51))).toBe('bis 09:05');
    expect(note(at(53))).toBe('verspätet');
    expect(note(at(55))).toBe('verspätet');
    expect(note(at(57))).toBe('vergessen');
    expect(
      within(at(57)).getByRole('button', { name: /stempeln$/ }),
    ).toBeTruthy();
  });
});

it('behält das Gleis an der Wendezeile und stempelt die Rückfahrt', () => {
  const s = westhafen();
  const r = s.scheduledRuns![0];
  s.time = r.departure + 10;
  r.actual[r.slot] = r.departure;
  r.arrivals[r.slot] = r.arrival;
  r.phase = 'outbound';
  s.timetable.entries.push(
    entry(803, {
      arrival: r.arrival,
      plannedArrival: r.arrival,
      departure: r.departure,
      plannedDeparture: r.departure,
    }),
  );
  renderShell(s);
  fireEvent.click(screen.getByRole('button', { name: 'Fahrplan' }));
  const row = screen.getByRole('row', { name: /802 → 803/ });
  expect(within(row).getByText('P3')).toBeTruthy();
  fireEvent.click(within(row).getByRole('button', { name: 'P 803 stempeln' }));
  expect(row.querySelector('.log-stamp.done')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'P 803 stempeln' })).toBeNull();
});
