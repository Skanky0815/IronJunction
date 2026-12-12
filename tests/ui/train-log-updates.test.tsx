import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { createGame } from '../../src/simulation/fixed-timetable';
import { applyCommand, tick } from '../../src/simulation/engine';
import {
  DAY,
  SERVICE_END,
  SERVICE_START,
} from '../../src/simulation/service-day';
import { dayTrains } from '../../src/simulation/timetable-preview';
import { TrainLog } from '../../src/ui/timetable/TrainLog';
import type { GameState } from '../../src/shared/types';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function log(state: GameState) {
  return <TrainLog state={structuredClone(state)} command={() => {}} />;
}

function numbers() {
  const book = screen.getByRole('region', { name: 'Zugmeldebuch' });
  return Array.from(book.querySelectorAll('tbody th'), (th) =>
    Number(th.textContent),
  )
    .filter(Number.isFinite)
    .sort((a, b) => a - b);
}

function checkRows(s: GameState) {
  const expected = [...s.timetable.entries, ...dayTrains(s)]
    .map((t) => t.number)
    .sort((a, b) => a - b);
  expect(numbers()).toEqual(expected);
}

it.each([
  [1901, 806],
  [1903, 818],
])(
  'behält P %i und P %i im geöffneten Fahrplan genau einmal',
  (counter, regular) => {
    const errors = vi.spyOn(console, 'error');
    const s = createGame();
    const runs = dayTrains(s);
    const due = runs.find((t) => t.number === counter)!.due;
    expect(runs.find((t) => t.number === regular)!.due).toBe(due);
    const view = render(log(s));
    checkRows(s);
    s.time = s.passenger!.nextDue;
    tick(s);
    view.rerender(log(s));
    checkRows(s);
    s.counterPassenger!.nextDue = due;
    s.time = due;
    for (let i = 0; i < 41; i++) tick(s);
    view.rerender(log(s));
    expect(s.timetable.entries.some((t) => t.number === counter)).toBe(true);
    checkRows(s);
    expect(numbers()).toEqual(expect.arrayContaining([counter, regular]));
    const before = numbers();
    view.unmount();
    render(log(s));
    expect(numbers()).toEqual(before);
    expect(
      errors.mock.calls.filter((args) => args.join(' ').includes('same key')),
    ).toEqual([]);
  },
);

it('trennt wartende Personenzüge vor der Vergabe der Zugnummern', () => {
  const errors = vi.spyOn(console, 'error');
  const s = createGame();
  s.time = s.counterPassenger!.nextDue;
  s.passenger!.nextDue = s.time;
  const view = render(log(s));
  const waiting = screen
    .getAllByRole('row')
    .filter(
      (row) =>
        row.querySelector('th')?.textContent === '—' &&
        row.querySelector('td')?.textContent === 'P',
    );
  expect(waiting).toHaveLength(2);
  tick(s);
  view.rerender(log(s));
  checkRows(s);
  expect(
    errors.mock.calls.filter((args) => args.join(' ').includes('same key')),
  ).toEqual([]);
});

it('behält getrennte Umläufe derselben Nummer und wechselt zum neuen Tagesplan', () => {
  const s = createGame();
  const view = render(log(s));
  const plan = numbers();
  for (let day = 0; day < 2; day++) {
    const start = day * DAY + SERVICE_START;
    for (const offset of [900, 4500]) {
      const at = start + offset;
      s.timetable.entries.push({
        service: 'freight',
        category: 'Üb',
        number: 44002,
        plannedArrival: at,
        plannedDeparture: null,
        arrival: at,
        departure: at + 60,
        stamped: at + 70,
        stampable: at + 60,
        stampPenalty: null,
      });
      s.time = at + 70;
      view.rerender(log(s));
    }
    expect(numbers().filter((n) => n === 44002)).toHaveLength(2);
    s.time = day * DAY + SERVICE_END;
    applyCommand(s, { type: 'endDay' });
    expect(s.time).toBe(start + DAY);
    view.rerender(log(s));
    expect(numbers()).toEqual(plan);
  }
});
