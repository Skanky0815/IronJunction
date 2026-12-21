import { levelData } from '../../src/levels/catalog';
import { checkLevelPlan } from '../../src/simulation/level-validation';
import { itinerary } from '../../src/simulation/station-conflicts';
import { expect, it } from 'vitest';
import { startStation } from '../../src/simulation/district';
import { tick } from '../../src/simulation/engine';
import { scheduledDay } from '../../src/simulation/scheduled-plan';
import { validateSave } from '../../src/persistence/save';
it('führt zwei P-Linien unabhängig über die gemeinsame Oststrecke', () => {
  const s = startStation('lindenau');
  const plan = scheduledDay(s);
  expect(
    plan.slice(0, 4).map((r) => [r.number, r.entry, r.track, r.exit]),
  ).toEqual([
    [1202, 'eastLine', 'L1', 'valleyWest'],
    [1402, 'eastLine', 'L2', 'forestWest'],
    [1203, 'valleyWest', 'L1', 'eastLine'],
    [1403, 'forestWest', 'L2', 'eastLine'],
  ]);
  validateSave(JSON.parse(JSON.stringify(s)));
  s.paused = false;
  while (s.time < 10.25 * 3600) tick(s);
  expect(s.scheduledRuns!.map((r) => [r.number, r.waitReason])).toEqual([
    [1204, ''],
    [1404, ''],
  ]);
  validateSave(JSON.parse(JSON.stringify(s)));
}, 90000);

it('prüft Zuglänge, Linien, Stellwerke und beide Anschlüsse vor Dienstbeginn', () => {
  const level = levelData('lindenau');
  const state = startStation(level.id);
  const [a, b] = level.duties;
  if (a.kind !== 'stop' || !a.line || b.kind !== 'stop' || !b.line)
    throw Error('Linien fehlen');
  const first = a.line,
    second = b.line;
  const check = (job: typeof a) =>
    checkLevelPlan({ ...level, duties: [job, b] }, state);
  expect(() => check({ ...a, line: { ...first, id: second.id } })).toThrow(
    /Linie/,
  );
  expect(() =>
    check({ ...a, line: { ...first, consist: second.consist } }),
  ).toThrow(/Linienzug/);
  expect(() => check({ ...a, east: 'L2' })).toThrow(
    /Fehlender Bahnsteighalt auf L2/,
  );
  const named = level.timetable.named!;
  expect(() =>
    checkLevelPlan(
      {
        ...level,
        timetable: {
          named: { ...named, [first.id]: { ...named[first.id], interval: 0 } },
        },
      },
      state,
    ),
  ).toThrow(/Takt/);
  expect(() =>
    checkLevelPlan(
      { ...level, camera: { ...level.camera, boxes: ['unbekannt'] } },
      state,
    ),
  ).toThrow(/Stellwerk/);
  state.vehicles['tal-lok'].length = 500;
  expect(() => check(a)).toThrow(/zu lang/);
});
it('ordnet Fahrwege und gespeicherte Fahrten nach Verband zu', () => {
  const s = startStation('lindenau');
  for (const r of s.scheduledRuns!) {
    const c = s.consists.find((c) => c.id === r.consistId)!;
    expect(itinerary(s, c)?.moves.map((m) => m.stand)).toEqual([
      [r.entry],
      [r.track],
      [],
    ]);
  }
  s.scheduledRuns![1].exit = s.scheduledRuns![0].exit;
  expect(() => validateSave(JSON.parse(JSON.stringify(s)))).toThrow();
});

it('schließt alle Trassen beider Linien bis Dienstende ab', () => {
  const s = startStation('lindenau');
  const numbers = scheduledDay(s)
    .map((r) => r.number)
    .sort();
  expect(numbers).toHaveLength(26);
  s.paused = false;
  for (let i = 0; i < 14 * 3600 * 20 && s.time < 22 * 3600; i++) tick(s);
  expect(s.scheduledRuns!.flatMap((r) => Object.keys(r.actual))).toHaveLength(
    numbers.length,
  );
  expect(s.timetable.entries.map((e) => e.number).sort()).toEqual(numbers);
  expect(s.lineBlocks.flatMap((l) => l.trains)).toEqual([]);
  expect(s.reservations).toHaveLength(0);
  validateSave(JSON.parse(JSON.stringify(s)));
}, 120000);
