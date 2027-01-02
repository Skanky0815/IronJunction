import { assignLoad } from '../helpers/freight-orders';
import { freshStation, freshWesthafen } from '../helpers/stations';
import type { StationKey } from '../../src/shared/district';
import type { GameState } from '../../src/shared/types';
import { validateSave } from '../../src/persistence/save';
import { stationTimetable } from '../../src/simulation/station-timetable';
import { offerFor } from '../../src/simulation/procurement';
import { expect, it } from 'vitest';
import { tick, applyCommand } from '../../src/simulation/engine';
import { occupancy, locate } from '../../src/simulation/track';
import { loadingZone } from '../../src/simulation/loading-zones';
import { stock } from '../../src/simulation/economy-state';

type Dropped = { s: GameState; ids: string[]; phases: Set<string> };
const dropped = new Map<StationKey, Dropped>();

function goodsRun(s: GameState) {
  const r = s.scheduledRuns!.find((x) => x.service === 'goods')!;
  return { r, c: s.consists.find((x) => x.id === r.consistId)! };
}

function checkFleet(s: GameState, consistId: string, all: string[]) {
  expect(s.consists.flatMap((x) => x.vehicleIds).sort()).toEqual(all);
  const parts = occupancy(s);
  for (const p of parts.filter((p) => p.consistId === consistId))
    if (
      parts.some(
        (q) =>
          q.consistId !== consistId &&
          q.edgeId === p.edgeId &&
          q.low < p.high - 0.01 &&
          q.high > p.low + 0.01,
      )
    )
      throw Error('Überlappung');
}

function afterDrop(id: StationKey): Dropped {
  if (!dropped.has(id)) {
    const s = freshStation(id);
    s.interlockingMode = 'automatic';
    const { r, c } = goodsRun(s);
    const ids = [...c.vehicleIds];
    const all = Object.keys(s.vehicles).sort();
    const phases = new Set<string>();
    s.paused = false;
    for (let i = 0; i < 140000 && r.visit < 2; i++) {
      tick(s);
      if (i % 100 === 0) checkFleet(s, c.id, all);
      phases.add(r.phase);
    }
    expect(r.visit).toBe(2);
    dropped.set(id, { s, ids, phases });
  }
  return structuredClone(dropped.get(id)!);
}

it.each([
  ['westhafen', 'g5', 'k3', 'g6', 6702],
  ['eichenfeld', 'G5', 'L', 'G6', 6802],
] as const)(
  '%s · Dg setzt Leerwagen ab und holt die beladene Gruppe mit der G 8.1 wieder ab',
  (id, drop, loader, pickup, number) => {
    const { s, ids, phases } = afterDrop(id);
    const { r, c } = goodsRun(s);
    const all = Object.keys(s.vehicles).sort();
    const placed = s.consists.find((x) => x.vehicleIds.includes(ids[5]))!;
    expect(placed.vehicleIds).toEqual(ids.slice(5));
    expect(locate(s.network, placed.path, placed.head).edgeId).toBe(drop);
    for (const wagon of placed.vehicleIds) {
      expect(s.vehicles[wagon].orderId).toBeNull();
      assignLoad(
        s,
        wagon,
        id === 'westhafen' ? 'k2' : 'kohle',
        'falkenried',
        'Kohle',
      );
    }
    placed.path = [{ edgeId: loader, direction: 1 }];
    placed.head = loadingZone(s.network, loader).high - 2;
    for (let i = 0; i < 270000 && r.visit < 3; i++) {
      tick(s);
      if (i % 100 === 0) checkFleet(s, c.id, all);
      phases.add(r.phase);
      if (r.visit === 2 && !r.coachId) {
        const group = s.consists.find((x) => x.vehicleIds.includes(ids[5]))!;
        if (
          group.path[0].edgeId === loader &&
          group.vehicleIds.every((id) => s.vehicles[id].load === 15)
        ) {
          group.path = [{ edgeId: pickup, direction: 1 }];
          group.head = s.network.edges[pickup].geometry.length / 2;
        }
      }
    }
    expect(
      r.visit,
      JSON.stringify([r.phase, r.waitReason, c.status, c.target, c.path]),
    ).toBe(3);
    const logs = s.timetable.entries.filter((e) => e.service === 'goods');
    expect(logs.map((e) => e.number)).toEqual([number, number + 1]);
    const rows = stationTimetable(s).rows;
    for (const entry of logs) {
      expect(
        rows.filter(
          (row) => row.kind === 'planned' && row.train.entry === entry,
        ),
      ).toHaveLength(1);
      expect(
        rows.some((row) => row.kind === 'entry' && row.entry === entry),
      ).toBe(false);
    }
    const turning = s.scheduledRuns!.find(
      (r) => r.service === 'passenger' && r.entry === r.exit,
    )!;
    for (const [slot, time] of Object.entries(turning.actual))
      expect(time - Number(slot) - 1800).toBeLessThan(1);
    expect(phases.has('collecting')).toBe(true);
    expect(c.vehicleIds.slice(0, 5)).toEqual(ids.slice(0, 5));
    expect(c.vehicleIds.slice(5).sort()).toEqual(ids.slice(5));
    expect(
      s.economy.transports.find((t) => t.to === 'falkenried')?.delivered,
    ).toBe(30);
    expect(stock(s, 'falkenried', 'Kohle')).toBeGreaterThan(0);
    expect(turning.visit).toBeGreaterThan(1);
  },
  180000,
);

it('lässt die Wagen auf G5 stehen, wenn G6 leer bleibt, und bestellt keine leere Abholung', () => {
  const { s, ids } = afterDrop('westhafen');
  const { r, c } = goodsRun(s);
  for (let i = 0; i < 300000 && r.visit < 4; i++) tick(s);
  expect(r.visit).toBe(2);
  expect(c.train).toBeUndefined();
  expect(r.phase).toBe('scheduled');
  expect(s.timetable.entries.filter((e) => e.service === 'goods')).toHaveLength(
    1,
  );
  expect(c.vehicleIds).toEqual(ids.slice(0, 5));
  expect(
    occupancy(s)
      .filter((p) => p.edgeId === 'g5')
      .map((p) => p.vehicleId)
      .sort(),
  ).toEqual(ids.slice(5));
  expect(stock(s, 'falkenried', 'Kohle')).toBe(0);
  expect(s.consists.flatMap((x) => x.vehicleIds).sort()).toEqual(
    Object.keys(s.vehicles).sort(),
  );
}, 180000);

it('liefert bestellte Fahrzeuge einmalig auf G5 und meldet Istzeiten im zentralen Fahrplan', () => {
  const s = freshWesthafen();
  s.interlockingMode = 'automatic';
  const r = s.scheduledRuns!.find((x) => x.service === 'goods')!;
  s.ledger.totals.Fracht = 400000 - s.ledger.balance;
  s.ledger.balance = 400000;
  const balance = s.ledger.balance;
  const models = ['Preußische T 3', s.vehicles['wagen-01'].model];
  for (const model of models) applyCommand(s, { type: 'buyVehicle', model });
  expect(s.purchases).toHaveLength(2);
  expect(s.ledger.balance).toBe(
    balance - models.reduce((sum, m) => sum + offerFor(m)!.price, 0),
  );
  const stop = () =>
    stationTimetable(s).rows.find(
      (row) => row.kind === 'planned' && row.train.number === 6702,
    );
  expect(stop()).toBeUndefined();
  s.paused = false;
  const { c } = goodsRun(s);
  for (let i = 0; i < 70000 && !c.train; i++) tick(s);
  expect(stop()).toMatchObject({
    train: { status: 'Fahrzeuglieferung', track: 'G5' },
  });
  s.paused = false;
  for (let i = 0; i < 140000 && r.visit === 1; i++) tick(s);
  expect(r.visit).toBe(2);
  const restored = validateSave(s);
  expect(restored.purchases).toEqual(s.purchases);
  for (const p of restored.purchases) {
    expect(p.visit).toBe(1);
    expect(s.consists.filter((c) => c.vehicleIds.includes(p.id))).toHaveLength(
      1,
    );
    expect(occupancy(restored).find((x) => x.vehicleId === p.id)?.edgeId).toBe(
      'g5',
    );
    expect(s.vehicles[p.id].model).toBe(p.model);
  }
  expect(stop()).toMatchObject({
    train: {
      arrival: expect.any(Number),
      departure: expect.any(Number),
      track: 'G5',
    },
  });
}, 90000);
