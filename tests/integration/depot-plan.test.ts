import { expect, it } from 'vitest';
import { districtPreview } from '../../src/test-levels/regional-freight';
import { startRegion } from '../../src/simulation/region-start';
import { depotPlan } from '../../src/simulation/depot-plan';
import { advanceDistrictFreight } from '../../src/simulation/district-freight';
import { deliveryRuns } from '../../src/simulation/district-deliveries';

it.each([
  [false, 27, 12, 3],
  [true, 30, 13, 6],
] as const)(
  'plant den Lokbedarf bei Kohlemangel %s',
  (shortage, local, external, goods) => {
    const r = districtPreview(shortage);
    const before = structuredClone(r.home.state.economy);
    const rows = depotPlan(r.home.state);
    const total = (away: boolean) =>
      rows.filter((d) => d.external === away).flatMap((d) => d.duties).length;
    const duties = rows.filter((d) => !d.external).flatMap((d) => d.duties);
    const count = (role: string) =>
      duties.filter((d) => d.role === role).length;
    expect(count('passenger')).toBe(12);
    expect(count('goods')).toBe(goods + 2);
    expect(count('yard')).toBe(6);
    expect(count('reserve')).toBe(4);
    expect(total(false)).toBe(local);
    expect(total(true)).toBe(external);
    expect(rows.find((d) => d.home === 'Westhafen')).toMatchObject({
      passenger: 2,
      goods,
      yard: 2,
      reserve: 2,
      services: 4,
    });
    expect(r.home.state.economy).toEqual(before);
    expect(
      r.run
        .district!.trains.flatMap((t) => t.wagons)
        .every((w) => !w.destination && !w.transport),
    ).toBe(true);
  },
);

it('plant im regulären Westhafen eine zusätzliche Übergabe für Falkenried ein', () => {
  const local = depotPlan(startRegion('westhafen')).filter((d) => !d.external);
  expect(local.flatMap((d) => d.duties)).toHaveLength(28);
  const port = local.find((d) => d.home === 'Westhafen')!;
  expect(port.goods).toBe(4);
  expect(
    port.duties.filter((d) => d.task.includes('Üb Falkenried')),
  ).toHaveLength(1);
});

it('bündelt zwei Einfuhren und setzt nur die fällige Gruppe am Zwischenhalt ab', () => {
  const r = districtPreview();
  const plan = r.run.district!;
  const advance = (time: number) => {
    r.home.state.time = r.port.state.time = time;
    advanceDistrictFreight(r.home.state, r.port.state);
  };
  for (const train of plan.trains) advance(train.calls.at(-1)!.time + 0.05);
  const runs = deliveryRuns(plan);
  expect(runs).toHaveLength(3);
  const all = runs.flatMap((d) => d.loads.map((l) => l.wagon.id));
  expect(new Set(all).size).toBe(all.length);
  const branch = runs.find((d) => d.path.at(-1) === 'kleinwalde')!;
  expect(branch.path).toEqual(['rosenburg', 'lindenau', 'kleinwalde']);
  expect(
    plan.trains.every((t) =>
      branch.loads.some((l) => t.wagons.includes(l.wagon)),
    ),
  ).toBe(true);
  for (const call of branch.calls.slice(1)) {
    advance(call.time);
    for (const { wagon } of branch.loads)
      expect(wagon.delivered).toBe(
        wagon.due! <= call.time ? wagon.due : undefined,
      );
  }
});

it('teilt Übergaben vor dem kurzen Empfangsgleis in Kleinwalde', () => {
  const plan = structuredClone(districtPreview().run.district!);
  const t = plan.trains[0];
  plan.trains = [t];
  t.arrived = t.calls.at(-1)!.time;
  t.wagons = t.wagons
    .slice(0, 12)
    .map((w) => ({ ...w, destination: 'kleinwalde', length: 12 }));
  const runs = deliveryRuns(plan);
  expect(runs.length).toBeGreaterThan(1);
  expect(runs.flatMap((r) => r.loads)).toHaveLength(12);
  expect(runs[1].calls[0].time).toBeGreaterThan(runs[0].calls[0].time);
});
