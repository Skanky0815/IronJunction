import { expect, it } from 'vitest';
import { startStation } from '../../src/simulation/district';
import { networkTrains } from '../../src/simulation/network-calls';
import { stationKeys } from '../../src/shared/district';
import { scheduledDay } from '../../src/simulation/scheduled-plan';
import {
  waitingTrains,
  givePrecedence,
  admitted,
} from '../../src/simulation/dispatching';
import { validateSave } from '../../src/persistence/save';
import { tick } from '../../src/simulation/engine';
import { neighbourYard } from '../../src/simulation/neighbour-yard-layout';

it.each(stationKeys)(
  'bindet %s an den statischen Fahrplan und die eigenen Gleise',
  (id) => {
    const s = startStation(id);
    expect(s.network.stations).toHaveLength(1);
    expect(validateSave(JSON.parse(JSON.stringify(s))).levelId).toBe(id);
    const trains = networkTrains(s);
    const p = trains.find((r) => r.number === 1202)!;
    expect(p.calls.map((c) => c.id)).toEqual([
      'grossstadt',
      'rosenburg',
      'lindenau',
      'falkenried',
    ]);
    expect(p.calls[1].departure).toBe(8.25 * 3600);
    expect(p.calls[2].arrival).toBe(p.calls[1].departure! + 510);
    expect(
      trains.find((r) => r.number === 1403)!.calls.map((c) => c.id),
    ).toEqual(['kleinwalde', 'lindenau', 'rosenburg', 'grossstadt']);
    if (id === 'lindenau')
      for (const track of neighbourYard(id))
        expect(
          s.network.edges[track.id].geometry.length,
        ).toBeGreaterThanOrEqual(track.length);
  },
  90000,
);
it('verknüpft alle Rosenburger Linien in beiden Richtungen', () => {
  const state = startStation('rosenburg');
  const r = scheduledDay(state);
  const runs = networkTrains(state);
  const others = [
    ...scheduledDay(startStation('lindenau')),
    ...scheduledDay(startStation('westhafen')),
  ];
  for (const row of r) {
    const next = others.find(
      (t) => t.number === row.number && t.service === row.service,
    )!;
    expect(next).toBeDefined();
    const run = runs.find((t) => t.number === row.number)!;
    for (const [id, stop] of [
      ['rosenburg', row],
      [row.service === 'passenger' ? 'lindenau' : 'westhafen', next],
    ] as const)
      expect(run.calls.find((c) => c.id === id)).toMatchObject({
        due: stop.due,
        arrival: stop.arrival,
        departure: stop.departure,
      });
    if (['rw', 'sw'].includes(row.exit)) expect(next.due).toBe(row.departure);
    else expect(row.due).toBe(next.departure);
  }
}, 90000);
it('speichert Vorrang nur für die gewählte Fahrt und lehnt veraltete Kennungen ab', () => {
  const s = startStation('lindenau');
  s.interlockingMode = 'manual';
  s.time = Math.max(...s.scheduledRuns!.map((t) => t.due));
  const [a, b] = waitingTrains(s);
  expect(a.service).toBe(b.service);
  expect(() => givePrecedence(s, a.service)).toThrow(/einzelne/);
  givePrecedence(s, b.service, b.runId);
  expect(waitingTrains(s).map((t) => t.preferred)).toEqual([true, false]);
  const restored = validateSave(JSON.parse(JSON.stringify(s)));
  admitted(restored, a.consistId);
  expect(restored.timetable.precedence).toBe(b.runId);
  admitted(restored, b.consistId);
  expect(restored.timetable.precedence).toBeNull();
  s.timetable.precedence = b.runId + 'fremd';
  expect(() => validateSave(s)).toThrow(/Zugmeldebuch/);
});
it('fährt Rosenburg über einen vollständigen Dienst', () => {
  const s = startStation('rosenburg');
  const plan = scheduledDay(s)
    .map((t) => t.number)
    .sort();
  expect(plan.length).toBeGreaterThan(26);
  s.paused = false;
  for (let i = 0; i < 14 * 3600 * 20 && s.time < 22 * 3600; i++) tick(s);
  expect(s.scheduledRuns!.map((t) => t.waitReason).filter(Boolean)).toEqual([]);
  expect(s.timetable.entries.map((t) => t.number).sort()).toEqual(plan);
  expect(s.reservations).toHaveLength(0);
  expect(s.lineBlocks.flatMap((l) => l.trains)).toHaveLength(0);
  validateSave(JSON.parse(JSON.stringify(s)));
}, 240000);
