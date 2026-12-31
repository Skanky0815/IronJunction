import { expect, it } from 'vitest';
import { FIXED_DT } from '../../src/simulation/engine-tick';
import { forestPreview } from '../../src/test-levels/forest-connection';
import { advanceForestRegion } from '../../src/simulation/regional-forest';
import { globalId } from '../../src/linked/vehicle-ids';
import { passengerConnection } from '../../src/simulation/passenger-connection';
import { startStation } from '../../src/simulation/district';
import { consistLength } from '../../src/simulation/track';

it('verwendet dieselben Zweiachser in Rosenburg und Lindenau', () => {
  for (const id of ['rosenburg', 'lindenau'] as const) {
    const state = startStation(id);
    const train = state.consists.find((c) => c.id.endsWith('wald'))!;
    expect(consistLength(state, train)).toBeCloseTo(54.4);
    expect(train.vehicleIds.map((key) => state.vehicles[key].model)).toEqual([
      'Preußische T 9.3',
      'Pwi pr 99',
      'BCi pr 91 · Bühnen',
      'Ci pr 91',
      'Di pr 91 · I 8',
    ]);
  }
  const tutorial = startStation('kleinwalde');
  expect(tutorial.vehicles['t11-01'].model).toBe('Preußische T 11');
  expect(tutorial.guideTimes).toBeDefined();
});

it.each([
  'region-waldbahn',
  'region-waldbahn-spaet',
  'region-waldbahn-verpasst',
])(
  'hält die Anschlussfrist in Lindenau ein (%s)',
  (id) => {
    const region = forestPreview(id)!;
    const { a, run } = region;
    const connection = passengerConnection(a.state, a.run)!;
    const first = run.calls[0];
    const steps = Math.ceil(
      (connection.deadline + 1 - a.state.time) / FIXED_DT,
    );
    for (let i = 0; i < steps && first.departed === undefined; i++)
      advanceForestRegion(region);
    expect(first.departed).toBeDefined();
    const arrival = connection.feeder.arrivals[connection.slot];
    if (id.endsWith('verpasst')) {
      expect(first.departed!).toBeCloseTo(connection.deadline, 0);
      expect(arrival === undefined || arrival + 90 > first.departed!).toBe(
        true,
      );
    } else {
      expect(first.departed!).toBeGreaterThanOrEqual(arrival + 90);
      expect(first.departed!).toBeCloseTo(
        Math.max(arrival + 90, first.departure!),
        0,
      );
    }
  },
  30000,
);

it('setzt in Kleinwalde um und kehrt mit denselben Fahrzeugen zurück', () => {
  const region = forestPreview('region-waldbahn-wende')!;
  const { a, b, run } = region;
  const phases = new Set<string>();
  for (let i = 0; i < 90000 && !region.done; i++) {
    advanceForestRegion(region);
    phases.add(b.run.phase);
    if (i % 100) continue;
    const ids = [a, b].flatMap(({ state }) => [
      ...Object.keys(state.vehicles).map((id) => globalId(id, state.levelId!)),
      ...Object.values(state.linked!.inbox ?? {}).flatMap((p) =>
        p.vehicles.map((v) => v.id),
      ),
    ]);
    for (const key of run.vehicles)
      expect(ids.filter((id) => id === key)).toHaveLength(1);
    expect(a.state.time).toBe(b.state.time);
  }
  expect(region.done).toBe(true);
  for (const phase of ['head', 'loop', 'neck', 'returning', 'boarding'])
    expect(phases.has(phase)).toBe(true);
  expect(a.run.number).toBe(1403);
  expect(
    a.consist.vehicleIds.map((id) => globalId(id, a.state.levelId!)),
  ).toEqual([run.vehicles[0], ...run.vehicles.slice(1).reverse()]);
}, 60000);

it('führt die Westhafener Garnitur über Falkenried bis zum Anschluss in Lindenau', () => {
  const region = forestPreview('region-talbahn')!;
  const { f, w, l, train, target, source } = region.valley!;
  const stations = [f, w, l, region.b.state];
  const seen = new Set<string>();
  for (let i = 0; i < 130000 && !region.done; i++) {
    advanceForestRegion(region);
    if (i % 100) continue;
    const ids = stations.flatMap((s) => [
      ...Object.keys(s.vehicles).map((id) => globalId(id, s.levelId!)),
      ...Object.values(s.linked!.inbox ?? {}).flatMap((p) =>
        p.vehicles.map((v) => v.id),
      ),
    ]);
    for (const id of train.vehicles)
      expect(ids.filter((key) => key === id)).toHaveLength(1);
    if (
      w.consists.some(
        (c) =>
          !c.offstage &&
          c.vehicleIds.some((id) =>
            train.vehicles.includes(globalId(id, 'westhafen')),
          ),
      )
    )
      seen.add('westhafen');
    if (source.train?.number === 803 && !source.offstage)
      seen.add('falkenried');
    if (target.train?.number === 1203 && !target.offstage) seen.add('lindenau');
  }
  expect([...seen]).toEqual(['westhafen', 'falkenried', 'lindenau']);
  expect(region.done).toBe(true);
  expect(stations.every((s) => s.time === l.time)).toBe(true);
  const [west, falk, lind] = train.calls;
  expect(west.departed).toBeLessThan(falk.arrived!);
  expect(falk.arrived).toBeLessThan(falk.departed!);
  expect(falk.departed).toBeGreaterThanOrEqual(falk.departure!);
  expect(train.reservedAt).toBeLessThan(train.handedOverAt!);
  expect(train.handedOverAt).toBeLessThan(train.releasedAt!);
  expect(train.releasedAt).toBeLessThanOrEqual(lind.arrived!);
  expect(lind.arrived).toBe(region.run.feeder.arrived);
  expect(region.run.calls[0].departed!).toBeCloseTo(
    lind.arrived! + region.run.feeder.transfer,
    0,
  );
  expect(region.block.train.releasedAt).toBeDefined();
  const turn = region.run.calls[1];
  expect(turn.departed).toBeCloseTo(turn.departure!, 0);
}, 60000);
