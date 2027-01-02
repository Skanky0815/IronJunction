import { assignLoad } from '../helpers/freight-orders';
import { locate } from '../../src/simulation/track';
import { localId } from '../../src/linked/vehicle-ids';
import { loadingZone } from '../../src/simulation/loading-zones';
import { globalId } from '../../src/linked/vehicle-ids';
import { misplaced } from '../helpers/linked';
import { scheduledDay } from '../../src/simulation/scheduled-plan';
import { expect, it } from 'vitest';
import { linkedPairs, selectPair } from '../../src/levels/network/linked-pair';
import { startLinkedStations } from '../../src/linked/start';
import {
  directLink,
  linkedSession,
  stepSession,
  restartStation,
} from '../helpers/linked-session';
import { operatingRuns } from '../../src/simulation/operating-runs';
import { startStation } from '../../src/simulation/district';

it('startet alle gegenseitigen Verbindungen mit den örtlichen Zugdiensten', () => {
  const pairs = linkedPairs();
  expect(pairs.map((p) => p.map((x) => x.id).join('-'))).toEqual(
    expect.arrayContaining([
      'falkenried-westhafen',
      'falkenried-lindenau',
      'kleinwalde-lindenau',
      'westhafen-rosenburg',
      'lindenau-rosenburg',
    ]),
  );
  for (const pair of pairs) {
    const [a, b] = startLinkedStations(pair);
    expect(selectPair(b.id, a.id).map(({ id }) => id)).toEqual([a.id, b.id]);
    for (const station of [a, b]) {
      const runs = operatingRuns(station.state);
      expect(runs.length).toBeGreaterThan(0);
      for (const r of runs)
        expect(station.state.consists.some((c) => c.id === r.consistId)).toBe(
          true,
        );
    }
  }
});

it.each([
  ['lindenau', 'rosenburg', 7600, [1202, 1402, 1203, 1403]],
  ['falkenried', 'westhafen', 40000, [802, 803, 6702, 1901, 1903]],
  ['westhafen', 'rosenburg', 16000, [202, 52, 53]],
] as const)(
  'führt Fahrplanläufe zwischen %s und %s in beide Richtungen fort',
  (a, b, seconds, numbers) => {
    const session = linkedSession(undefined, selectPair(a, b));
    const fleet = session.stations.flatMap(({ state, id }) =>
      state.consists
        .filter((c) => state.linked?.plans?.[c.id])
        .flatMap((c) => c.vehicleIds.map((v) => globalId(v, id))),
    );
    for (const st of session.stations) st.state.interlockingMode = 'automatic';
    const receiver = session.stations.find((st) => st.id === b)!.state;
    const origin = session.stations.find((st) => st.id === a)!.state;
    let loadedArrival = false;
    for (let i = 0; i < seconds * 20; i++) {
      stepSession(session);
      if (a !== 'falkenried' || i % 100 !== 0) continue;
      const ids = receiver.linked?.yardWagons;
      if (
        ids?.length &&
        ids.every((id) => origin.vehicles[localId(id, a)]?.load === 15)
      )
        loadedArrival = true;
      if (
        !ids ||
        receiver.scheduledRuns?.find((r) => r.service === 'goods')?.visit !== 2
      )
        continue;
      const group = receiver.consists.find((c) =>
        c.vehicleIds.includes(ids[0]),
      );
      if (!group || group.vehicleIds.length !== ids.length) continue;
      if (locate(receiver.network, group.path, group.head).edgeId === 'g5') {
        for (const id of ids)
          assignLoad(receiver, id, 'k2', 'falkenried', 'Kohle');
        group.path = [{ edgeId: 'k3', direction: 1 }];
        group.head = loadingZone(receiver.network, 'k3').high - 2;
      } else if (
        group.path[0].edgeId === 'k3' &&
        ids.every((id) => receiver.vehicles[id].load === 15)
      ) {
        group.path = [{ edgeId: 'g6', direction: 1 }];
        group.head = receiver.network.edges.g6.geometry.length / 2;
      }
    }
    const { passages } = session.office;
    expect(misplaced(session, fleet)).toEqual([]);
    if (a === 'falkenried') {
      const counters = passages.filter(
        (p) => !p.returnFor && [1901, 1903].includes(p.train.number),
      );
      expect(counters.map((p) => p.train.number)).toEqual([1901, 1903]);
      expect(counters[0].vehicles.map((v) => v.id)).toEqual(
        counters[1].vehicles.map((v) => v.id),
      );
      const first = passages.find((p) => p.train.number === 6702)!;
      const yard = session.stations.find((st) => st.id === b)!.state.linked!
        .yardWagons!;
      const loaded = passages.find((p) => p.train.number === 6703)!;
      expect(loaded.cargo).toHaveLength(2);
      expect(loadedArrival).toBe(true);
      for (const id of yard) {
        expect(loaded.cargo).toContainEqual({
          vehicleId: id,
          commodity: 'Kohle',
          amount: 15,
        });
        expect(loaded.vehicles.find((v) => v.id === id)).toMatchObject({
          cargo: 'Kohle',
          load: 15,
        });
      }
      expect(yard.length).toBeGreaterThan(0);
      expect(first.vehicles.slice(-yard.length).map((v) => v.id)).toEqual(yard);
    }
    for (const run of passages) {
      const back = passages.find(
        (p) =>
          p.train.number === run.train.number + 1 && p.station !== run.station,
      );
      if (!back || run.train.category === 'Dg') continue;
      const ids = run.vehicles.map((v) => v.id).sort();
      const returning = back.vehicles.map((v) => v.id).sort();
      if (
        origin.linked?.reliefs?.length &&
        run.station !== a &&
        run.train.category === 'P'
      )
        expect(returning.filter((id) => ids.includes(id))).toEqual([]);
      else expect(returning).toEqual(ids);
    }
    expect(new Set(passages.map((p) => p.station))).toEqual(new Set([a, b]));
    for (const number of numbers) {
      const runs = passages.filter(
        (p) => !p.returnFor && p.id.endsWith(',' + number + ']'),
      );
      expect(runs, String(number)).toHaveLength(1);
      const target = session.stations.find((st) => st.id !== runs[0].station)!;
      expect(target.state.linked?.receipts?.[runs[0].id]).toBe(runs[0].at);
      const entry = target.state.timetable.entries.find(
        (e) => e.number === number,
      );
      const scheduled = scheduledDay(target.state).find(
        (r) => r.number === number,
      );
      const active = target.state.scheduledRuns?.find(
        (r) => r.consistId === scheduled?.consistId,
      );
      const arrival =
        (scheduled && active?.arrivals[scheduled.slot]) ?? entry?.arrival;
      expect({ number, arrival }).toMatchObject({
        number,
        arrival: expect.any(Number),
      });
      expect(arrival).toBeGreaterThan(runs[0].at);
    }
  },
  600_000,
);

it('wartet auf die verspätete Zugmeldung und übernimmt sie nach Wiederbeitritt nur einmal', () => {
  let hold = true;
  const session = linkedSession(
    {
      ...directLink,
      requests: (_, requests) => (hold ? [] : requests.flatMap((r) => [r, r])),
    },
    selectPair('rosenburg', 'lindenau'),
  );
  for (const st of session.stations) st.state.interlockingMode = 'automatic';
  for (let i = 0; i < 42000; i++) stepSession(session);
  const source = session.stations.find((st) => st.id === 'rosenburg')!;
  const target = session.stations.find((st) => st.id === 'lindenau')!;
  expect(source.state.linked?.pending).toHaveLength(1);
  const sent = source.state.linked!.pending![0];
  const ids = sent.vehicles.map((v) => v.id);
  for (const id of ids)
    expect(
      source.state.vehicles[id.slice(source.id.length + 1)],
    ).toBeUndefined();
  expect(
    target.state.scheduledRuns?.find((r) => r.number === 1202)?.waitReason,
  ).toContain('Nachbarbahnhof');
  expect(target.state.timetable.entries.some((t) => t.number === 1202)).toBe(
    false,
  );
  const release = target.state.time;
  restartStation(session, source.id);
  hold = false;
  for (let i = 0; i < 15000; i++) stepSession(session);
  expect(session.office.passages).toHaveLength(1);
  expect(session.office.passages[0].vehicles).toEqual(sent.vehicles);
  expect(misplaced(session, ids)).toEqual([]);
  const restored = restartStation(session, target.id);
  for (const { id, number, model } of sent.vehicles)
    expect(restored.state.vehicles[id]).toMatchObject({ number, model });
  for (let i = 0; i < 10; i++) stepSession(session);
  expect(misplaced(session, ids)).toEqual([]);
  const entries = target.state.timetable.entries.filter(
    (t) => t.number === 1202,
  );
  expect(entries).toHaveLength(1);
  expect(entries[0].arrival).toBeGreaterThan(release);
}, 30000);

it('belässt die Einzelspielerfahrt am virtuellen Nachbarn', () => {
  const state = startStation('lindenau', true);
  expect(state.linked).toBeUndefined();
  expect(state.scheduledRuns?.map((r) => r.number)).toContain(1202);
  expect(() => selectPair('westhafen', 'eichenfeld')).toThrow('Strecke');
});
