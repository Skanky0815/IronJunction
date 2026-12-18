import { stationTimetable } from '../../src/simulation/station-timetable';
import { offerFor } from '../../src/simulation/procurement';
import { expect, it } from 'vitest';
import { westhafen } from '../../src/simulation/westhafen';
import { tick, applyCommand } from '../../src/simulation/engine';
import { occupancy, locate } from '../../src/simulation/track';
import { loadingZone } from '../../src/simulation/loading-zones';
import { stock } from '../../src/simulation/economy-state';

it('Dg setzt Leerwagen ab und holt die beladene Gruppe mit der G 8.1 wieder ab', () => {
  const s = westhafen();
  const r = s.westhafenRuns!.find((x) => x.service === 'goods')!;
  const c = s.consists.find((x) => x.id === r.consistId)!;
  const ids = [...c.vehicleIds];
  const all = Object.keys(s.vehicles).sort();
  const phases = new Set<string>();
  s.paused = false;
  let loaded = false;
  for (let i = 0; i < 270000 && r.visit < 3; i++) {
    tick(s);

    if (i % 100 === 0) {
      expect(s.consists.flatMap((x) => x.vehicleIds).sort()).toEqual(all);
      const parts = occupancy(s);
      for (const p of parts.filter((p) => p.consistId === c.id))
        if (
          parts.some(
            (q) =>
              q.consistId !== c.id &&
              q.edgeId === p.edgeId &&
              q.low < p.high - 0.01 &&
              q.high > p.low + 0.01,
          )
        )
          throw Error('Überlappung');
    }
    phases.add(r.phase);
    if (r.visit === 2 && !loaded) {
      const group = s.consists.find((x) => x.vehicleIds.includes(ids[5]))!;
      expect(group.vehicleIds).toEqual(ids.slice(5));
      expect(locate(s.network, group.path, group.head).edgeId).toBe('g5');
      group.path = [{ edgeId: 'k3', direction: 1 }];
      group.head = loadingZone(s.network, 'k3').high - 2;
      loaded = true;
    }
    if (loaded && r.visit === 2 && !r.coachId) {
      const group = s.consists.find((x) => x.vehicleIds.includes(ids[5]))!;
      if (
        group.path[0].edgeId === 'k3' &&
        group.vehicleIds.every((id) => s.vehicles[id].load === 15)
      ) {
        group.path = [{ edgeId: 'g6', direction: 1 }];
        group.head = s.network.edges.g6.geometry.length / 2;
      }
    }
  }
  expect(r.visit).toBe(3);
  for (const [slot, time] of Object.entries(s.westhafenRuns![0].actual))
    expect(time - Number(slot) - 1800).toBeLessThan(1);
  expect(phases.has('collecting')).toBe(true);
  expect(c.vehicleIds.slice(0, 5)).toEqual(ids.slice(0, 5));
  expect(c.vehicleIds.slice(5).sort()).toEqual(ids.slice(5));
  expect(
    s.economy.transports.find((t) => t.to === 'falkenried')?.delivered,
  ).toBe(30);
  expect(stock(s, 'falkenried', 'Kohle')).toBeGreaterThan(0);
  expect(s.westhafenRuns![0].visit).toBeGreaterThan(1);
}, 180000);

it('lässt die Wagen auf G5 stehen, wenn G6 leer bleibt, und fährt ohne Ersatzwagen weiter', () => {
  const s = westhafen();
  const r = s.westhafenRuns!.find((x) => x.service === 'goods')!;
  const c = s.consists.find((x) => x.id === r.consistId)!;
  const ids = [...c.vehicleIds];
  s.paused = false;
  for (let i = 0; i < 420000 && r.visit < 4; i++) tick(s);
  expect(r.visit).toBe(4);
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
  const s = westhafen();
  const r = s.westhafenRuns!.find((x) => x.service === 'goods')!;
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
  expect(stop()).toMatchObject({
    train: { status: 'Fahrzeuglieferung', track: 'G5' },
  });
  s.paused = false;
  for (let i = 0; i < 140000 && r.visit === 1; i++) tick(s);
  expect(r.visit).toBe(2);
  for (const p of s.purchases) {
    expect(p.visit).toBe(1);
    expect(s.consists.filter((c) => c.vehicleIds.includes(p.id))).toHaveLength(
      1,
    );
    expect(occupancy(s).find((x) => x.vehicleId === p.id)?.edgeId).toBe('g5');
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
