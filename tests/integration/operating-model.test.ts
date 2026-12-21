import { expect, it } from 'vitest';
import { levelData, stationLevels } from '../../src/levels/catalog';
import { NEIGHBOURS } from '../../src/levels/network/rail-network';
import { localPassenger } from '../../src/levels/stock';
import { startStation } from '../../src/simulation/district';
import { networkTrains } from '../../src/simulation/network-calls';
import { dayTrains } from '../../src/simulation/timetable-preview';
import { scheduledDay } from '../../src/simulation/scheduled-plan';
import { departureNumber } from '../../src/simulation/linked-plan';
import { slotOperation } from '../../src/simulation/run-intent';
import { checkLevelPlan } from '../../src/simulation/level-validation';
import { validateSave } from '../../src/persistence/save';

it('unterscheidet durchgehende und wendende P-Züge unabhängig von der Reihenfolge', () => {
  const level = levelData('westhafen');
  const { duties, stock, timetable } = level;
  const line = { id: 'Querbahn', consist: 'quer', direction: 'west' as const };
  try {
    level.duties = [
      {
        kind: 'stop',
        line,
        service: 'passenger',
        west: 'p1',
        east: 'p2',
        dwell: 75,
      },
      ...duties,
    ];
    level.stock = {
      ...stock,
      trains: [
        ...stock.trains,
        localPassenger({ ...line, track: 'p1', head: 180 }, 4),
      ],
    };
    level.timetable = {
      ...timetable,
      named: {
        Querbahn: {
          origin: 'rosenburg',
          destination: 'grossstadt',
          calls: ['westhafen'],
          first: 30000,
          interval: 3600,
          numberBase: 1600,
        },
      },
    };
    const s = startStation(level.id);
    const runs = scheduledDay(s);
    const [first, second] = runs.filter((r) => r.consistId === 'quer');
    const turn = runs.find((r) => r.consistId === 'personenzug')!;
    expect(slotOperation(s, first)).toBe('stop');
    expect(slotOperation(s, turn)).toBe('turn');
    expect(first.departure - first.arrival).toBe(75);
    expect(second.slot - first.slot).toBe(3600);
    expect([first.entry, second.entry]).toEqual(['east-in', 'west-in']);
    expect([first.track, second.track, turn.track]).toEqual(['p1', 'p2', 'p3']);
    expect(departureNumber(s, first)).toBe(first.number);
    expect(departureNumber(s, turn)).toBe(turn.number + 1);
    expect(validateSave(structuredClone(s)).levelId).toBe(level.id);
    const bad = structuredClone(s);
    bad.scheduledRuns!.find((r) => r.consistId === 'quer')!.phase = 'unloading';
    expect(() => validateSave(bad)).toThrow(/Zuglauf/);
  } finally {
    Object.assign(level, { duties, stock, timetable });
  }
}, 60000);
it('liest die virtuellen Kapazitäten und Namen aus den Stationsdaten', () => {
  for (const level of stationLevels) {
    expect(NEIGHBOURS[level.id]).toEqual({
      name: level.station.name,
      tracks: level.neighbour.tracks,
      dwell: level.neighbour.dwell,
    });
  }
});
it('verknüpft Regelzüge, Wende, Dg und Richtzeiten ohne Verweisgleichheit', () => {
  const f = startStation('falkenried');
  const w = startStation('westhafen');
  const level = levelData('rosenburg');
  const original = level.timetable;
  try {
    level.timetable = structuredClone(original);
    const rows = networkTrains(w);
    expect(rows.filter((r) => r.number === 202)).toHaveLength(1);
    const local = dayTrains(f);
    for (const n of [802, 803, 6702, 6703, 102, 12]) {
      const run = rows.find((r) => r.number === n)!;
      const station = run.calls.find((c) => c.id === 'falkenried')!;
      const train = local.find((r) => r.number === n)!;
      expect(station.arrival).toBe(train.plannedArrival);
      if (train.plannedDeparture !== null)
        expect(station.departure).toBe(train.plannedDeparture);
    }
    for (const run of scheduledDay(w).filter((r) => r.service === 'goods')) {
      const stop = rows
        .find((r) => r.number === run.number)!
        .calls.find((c) => c.id === 'westhafen');
      expect(stop).toMatchObject({
        due: run.due,
        arrival: run.arrival,
        departure: run.departure,
      });
    }
    const wende = scheduledDay(w).find((r) => r.number === 802)!;
    expect(rows.find((r) => r.number === 802)!.calls.at(-1)!.arrival).toBe(
      wende.arrival,
    );
    expect(rows.find((r) => r.number === 803)!.calls[0].departure).toBe(
      wende.departure,
    );
    expect(rows.find((r) => r.number === 'PmG')!.calls.at(-1)!.arrival).toBe(
      8 * 3600 + 180,
    );
    expect(rows.find((r) => r.number === 'T 11')!.calls[0].departure).toBe(
      8.5 * 3600,
    );
  } finally {
    level.timetable = original;
  }
}, 60000);
it('prüft Zugnummern über benannte und reguläre Linien hinweg', () => {
  const level = levelData('rosenburg');
  const s = startStation(level.id);
  const regular = level.duties.find(
    (d) => d.kind === 'stop' && d.service === 'express',
  )!;
  expect(() =>
    checkLevelPlan({ ...level, duties: [...level.duties, regular] }, s),
  ).toThrow(/Dienst/);
  const named = level.timetable.named!;
  const bad = {
    ...named,
    Talbahn: { ...named.Talbahn, numberBase: named.Waldbahn.numberBase },
  };
  expect(() =>
    checkLevelPlan(
      { ...level, timetable: { ...level.timetable, named: bad } },
      s,
    ),
  ).toThrow(/Zugnummer/);
});
