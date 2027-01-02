import { expect, it } from 'vitest';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { startRegion } from '../../src/simulation/region-start';
import { locate } from '../../src/simulation/track';
import { stationTimetable } from '../../src/simulation/station-timetable';
import { grantOffers } from '../helpers/line-arrival';
import { preparedPassenger } from '../helpers/passenger-preparation';

function crossing() {
  const s = startRegion('falkenried');
  s.time = 8 * 3600 + 25 * 60;
  s.paused = false;
  s.interlockingMode = 'manual';
  return s;
}
function advance(s: GameState, seconds: number) {
  for (let i = 0; i < seconds * 20; i++) {
    grantOffers(s);
    tick(s);
  }
}
function enter(s: GameState, signalId: string) {
  applyCommand(s, { type: 'lockDetectedRoute', signalId });
  applyCommand(s, { type: 'signal', signalId, enabled: true });
}
function run(s: GameState, number: number) {
  return s.scheduledRuns!.find((r) => r.number === number)!;
}
function train(s: GameState, number: number) {
  return s.consists.find((c) => c.id === run(s, number).consistId)!;
}
it.each([
  { points: 'W12', west: 'g0', east: 'g1', first: 'Gl1', second: 'Gl2' },
  { points: 'W05', west: 'g1', east: 'g0', first: 'Gl2', second: 'Gl1' },
])(
  'lässt P 805 und P 1202 über $points kreuzen und merkt sich die Bahnsteige',
  ({ points, west, east, first, second }) => {
    const s = crossing();
    advance(s, 660);
    expect(train(s, 805).signalWait?.signalId).toBe('A');
    expect(train(s, 1202).signalWait?.signalId).toBe('N');
    applyCommand(s, { type: 'switch', switchId: points });
    enter(s, 'A');
    enter(s, 'N');
    expect(
      s.events.some((e) => e.message.includes('komme ich nicht weiter')),
    ).toBe(false);
    advance(s, 165);
    const copy = validateSave(JSON.parse(JSON.stringify(s)));
    for (const [number, edge, track] of [
      [805, west, first],
      [1202, east, second],
    ] as const) {
      const c = train(copy, number);
      const r = run(copy, number);
      expect(locate(copy.network, c.path, c.head).edgeId).toBe(edge);
      expect(r.track).toBe(edge);
      expect(r.stops[r.slot]).toBe(track);
      expect(
        stationTimetable(copy).rows.find(
          (row) =>
            row.kind === 'planned' &&
            String(row.train.number).startsWith(String(number)),
        ),
      ).toMatchObject({ train: { track } });
    }
    expect(run(copy, 1202).phase).toBe('preparing');
    expect(run(copy, 1202).returnNumber).toBe(1203);
  },
);
it('weicht bei besetztem Vorzugsgleis auf den anderen Bahnsteig aus', () => {
  const s = crossing();
  s.interlockingMode = 'automatic';
  advance(s, 1150);
  expect(run(s, 1202).stops[run(s, 1202).slot]).toBe('Gl2');
  expect(run(s, 805).stops[run(s, 805).slot]).toBe('Gl1');
});
it('akzeptiert in Westhafen einen bereitgestellten P 805 auf P3 statt P4', () => {
  const { s, c, r } = preparedPassenger(805);
  c.path = [{ edgeId: 'p3', direction: 1 }];
  c.head = 164.5;
  applyCommand(s, { type: 'readyPassenger', consistId: c.id });
  expect(r.phase).toBe('boarding');
  expect(r.track).toBe('p3');
  expect(r.stops[r.slot]).toBe('P3');
});
