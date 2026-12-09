import { describe, expect, it } from 'vitest';
import { levels as wagonLevels } from '../../src/test-levels/levels/wagen';
import { WAGON_TYPES } from '../../src/test-levels/kit-wagon-types';
import {
  TRAIN_TRACK,
  VARIANT_TRACK,
  wagonTypeVariants,
} from '../../src/test-levels/kit-wagon-levels';
import { isTestLevel } from '../../src/test-levels/levels';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import { vehicleKind } from '../../src/rendering/vehicle-kinds';
import type { Consist, GameState } from '../../src/shared/types';

const LOCOMOTIVE_KINDS = ['t11', 't3', 'g81', 'p8', 's9'];
const kindOf = (key: string) =>
  vehicleKind(
    wagonVehicle(
      wagonClasses.find((c) => c.key === key)!,
      {
        id: key,
        number: key,
        owner: 'Test',
      },
    ),
  );
const levels = wagonLevels();
const cases = WAGON_TYPES.map((type, i) => ({
  id: levels[i].id,
  type,
  level: levels[i],
}));

function span(s: GameState, c: Consist): [number, number] {
  const length = c.vehicleIds.reduce(
    (sum, id) => sum + s.vehicles[id].length,
    0,
  );
  return [c.head - length, c.head];
}

function expectApart(s: GameState, consists: Consist[]) {
  const spans = consists.map((c) => span(s, c)).sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < spans.length; i++)
    expect(spans[i][0]).toBeGreaterThan(spans[i - 1][1]);
}

describe('wagon type test levels', () => {
  it('gives every modelled wagon kind exactly one level', () => {
    const modelled = wagonClasses
      .map((c) => [c.key, kindOf(c.key)] as const)
      .filter(([, kind]) => kind && !LOCOMOTIVE_KINDS.includes(kind));
    const covered = WAGON_TYPES.flatMap((type) => type.classes);
    expect(covered.toSorted()).toEqual(modelled.map(([k]) => k).toSorted());
    for (const type of WAGON_TYPES)
      expect(new Set(type.classes.map(kindOf)).size).toBe(1);
  });

  it.each(cases)('$id starts through the test level registry', ({ id }) => {
    expect(isTestLevel(id)).toBe(true);
  });

  it.each(cases)(
    '$id shows each declared variant loose on track 1',
    ({ type, level }) => {
      const s = level.build();
      const variants = wagonTypeVariants(type);
      expect(Object.keys(s.network.edges).toSorted()).toEqual(
        [TRAIN_TRACK, VARIANT_TRACK].toSorted(),
      );
      const loose = s.consists.filter(
        (c) => c.path[0].edgeId === VARIANT_TRACK,
      );
      expect(loose.map((c) => c.vehicleIds.length)).toEqual(
        variants.map(() => 1),
      );
      const shown = loose
        .toSorted((a, b) => a.head - b.head)
        .map((c) => s.vehicles[c.vehicleIds[0]]);
      expect(shown.map((v) => [v.model, v.brakeCab, v.facing])).toEqual(
        variants.map((v) => [v.wagonClass.model, v.brakeCab, 1]),
      );
      expectApart(s, loose);
    },
  );

  it.each(cases)(
    '$id couples a locomotive and the type on track 2',
    ({ type, level }) => {
      const s = level.build();
      const trains = s.consists.filter((c) => c.path[0].edgeId === TRAIN_TRACK);
      expect(trains).toHaveLength(1);
      const vehicles = trains[0].vehicleIds.map((id) => s.vehicles[id]);
      expect(vehicles[0].kind).toBe('locomotive');
      const models = type.classes.map(
        (key) => wagonClasses.find((c) => c.key === key)!.model,
      );
      expect(vehicles.slice(1).length).toBeGreaterThan(0);
      for (const v of vehicles.slice(1)) expect(models).toContain(v.model);
      expect(span(s, trains[0])[0]).toBeGreaterThanOrEqual(0);
    },
  );
});
