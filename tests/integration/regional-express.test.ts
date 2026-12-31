import { networkTrains } from '../../src/simulation/network-calls';
import { expect, it } from 'vitest';
import { globalId } from '../../src/linked/vehicle-ids';
import { regionalPreview } from '../../src/test-levels/regional-express';
import {
  advanceExpressRegion,
  startExpressRegion,
  type ExpressRegion,
} from '../../src/simulation/regional-express';
import { regionalConflict } from '../../src/simulation/regional-block';
import { lineStatus } from '../../src/simulation/line-blocks';
import { FIXED_DT } from '../../src/simulation/engine';

function until(region: ExpressRegion, done: () => boolean) {
  while (
    !done() &&
    region.tick < 3600 / FIXED_DT &&
    !region.source.state.paused
  ) {
    advanceExpressRegion(region);
  }
  expect(done()).toBe(true);
  expect(region.source.state.time).toBe(region.target.state.time);
}

function fleet({ source, target }: ExpressRegion) {
  return [
    ...source.consist.vehicleIds.map((id) => globalId(id, source.id)),
    ...Object.values(target.state.linked!.inbox ?? {}).flatMap((p) =>
      p.vehicles.map((v) => v.id),
    ),
    ...target.consist.vehicleIds.map((id) => globalId(id, target.id)),
  ];
}

it.each([
  ['ost', 'Westmark', 'Ostheide', 'AB4ü Bay 01', 300, 360],
  ['west', 'Ostheide', 'Westmark', 'BC4 Sa 97', 360, 300],
] as const)(
  'führt den gemischten D-Zug bis zum Nachbarbezirk (%s)',
  (direction, from, to, coach, inbound, outbound) => {
    const region = regionalPreview('region-bezirk-' + direction)!;
    const { train, target } = region;
    const [start, entry, , , exit, end] = train.calls;
    expect(start.station).toBe(from);
    expect(end.station).toBe(to);
    expect(train.models).toHaveLength(7);
    const models = train.models!.map((model) => model.split(' · ')[0]);
    const group =
      direction === 'ost'
        ? ['C4ü Bay 11', coach, 'C4 Sa 13']
        : ['C4 Sa 13', coach, 'C4ü Bay 11'];
    expect(models.slice(1)).toEqual(['Pw4', ...group, 'CC', 'PwPost']);
    expect(new Set(train.vehicles).size).toBe(7);
    until(region, () => train.releasedAt !== undefined);
    expect(fleet(region)).toEqual(train.vehicles);
    expect(
      target.consist.vehicleIds.map((id) => target.state.vehicles[id].model),
    ).toEqual(train.models);
    until(region, () => train.section === 10);
    expect(entry.arrived! - start.departed!).toBeCloseTo(inbound, 0);
    expect(exit.departed!).toBeGreaterThanOrEqual(exit.departure!);
    expect(entry.departed!).toBeGreaterThanOrEqual(entry.arrived! + 59.95);
    expect(exit.departed!).toBeGreaterThanOrEqual(exit.arrived! + 60);
    expect(end.arrived! - exit.departed!).toBeCloseTo(outbound, 0);
    expect(region.source.state.paused).toBe(true);
    expect(fleet(region)).toEqual(train.vehicles);
  },
  30000,
);

it.each(['east', 'west'] as const)(
  'führt genau eine D-Zug-Garnitur durch beide Bahnhöfe (%s)',
  (direction) => {
    const region = startExpressRegion(direction);
    const { train, target, source } = region;
    expect(train.calls.map((c) => c.station)).toEqual(
      direction === 'east'
        ? ['grossstadt', 'westhafen', 'rosenburg', 'oststadt']
        : ['oststadt', 'rosenburg', 'westhafen', 'grossstadt'],
    );
    for (const { state } of [source, target]) {
      const row = networkTrains(state).find(
        (row) => row.number === train.number && row.category === 'D',
      )!;
      expect(row.calls.map((c) => [c.id, c.arrival, c.departure])).toEqual(
        train.calls.map((c) => [
          c.station,
          c.arrival ?? null,
          c.departure ?? null,
        ]),
      );
    }
    expect(train.vehicles.length).toBeGreaterThan(1);
    expect(fleet(region)).toEqual(train.vehicles);
    until(region, () => train.reservedAt !== undefined);
    expect(
      regionalConflict(target.state, target.entry, 'outbound', 'anderer'),
    ).toBeTruthy();
    until(region, () => train.handedOverAt !== undefined);
    expect(source.consist.vehicleIds).toEqual([]);
    expect(fleet(region)).toEqual(train.vehicles);
    until(region, () => !target.consist.offstage);
    expect(train.releasedAt).toBeUndefined();
    expect(lineStatus(target.state, target.entry).consistIds).toContain(
      target.consist.id,
    );
    until(region, () => train.releasedAt !== undefined);
    expect(lineStatus(target.state, target.entry).consistIds).not.toContain(
      target.consist.id,
    );
    expect(
      regionalConflict(target.state, target.entry, 'outbound', 'anderer'),
    ).toBeNull();
    until(region, () => train.section === 6);
    expect(fleet(region)).toEqual(train.vehicles);
    const [a, b, c, d] = train.calls;
    for (const call of train.calls) {
      if (call.arrival !== undefined)
        expect(Math.abs(call.arrived! - call.arrival)).toBeLessThan(10);
      if (call.departure !== undefined)
        expect(Math.abs(call.departed! - call.departure)).toBeLessThan(2);
    }
    const times = [
      a.departed,
      b.arrived,
      b.departed,
      train.handedOverAt,
      train.releasedAt,
      c.arrived,
      c.departed,
      d.arrived,
    ];
    expect(
      times.every((t, i) => t !== undefined && (!i || t > times[i - 1]!)),
    ).toBe(true);
    const end = region.tick;
    advanceExpressRegion(region);
    expect(region.tick).toBe(end);
  },
  30000,
);

it('wartet in Westhafen auf R1 und trägt die Verspätung bis Oststadt weiter', () => {
  const region = regionalPreview('region-d-belegt')!;
  const { source, train } = region;
  const [, w, r, o] = train.calls;
  until(region, () => source.state.time > w.departure! + 180);
  expect(train.waiting).toContain('R1');
  expect(w.departed).toBeUndefined();
  expect(train.reservedAt).toBeUndefined();
  expect(source.consist.speed).toBe(0);
  until(region, () => train.section === 6);
  for (const [actual, plan] of [
    [w.departed, w.departure],
    [r.arrived, r.arrival],
    [o.arrived, o.arrival],
  ]) {
    expect(actual! - plan!).toBeGreaterThan(240);
  }
  expect(fleet(region)).toEqual(train.vehicles);
}, 30000);
