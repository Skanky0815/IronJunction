import { describe, expect, it } from 'vitest';
import { levels as wagonLevels } from '../../src/test-levels/levels/wagen';
import { WAGON_TYPES } from '../../src/test-levels/kit-wagon-types';
import { wagonTypeVariants } from '../../src/test-levels/kit-wagon-levels';
import {
  CURVE_RUN,
  CURVE_TRACK,
  TRAIN_TRACK,
  TURNED_TRACK,
  VARIANT_TRACK,
} from '../../src/test-levels/kit-wagon-tracks';
import { isTestLevel } from '../../src/test-levels/levels';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import { vehiclePoses } from '../../src/simulation/track';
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
  state: levels[i].build(),
}));

const on = (s: GameState, edgeId: string) =>
  s.consists.filter((c) => c.path[0].edgeId === edgeId);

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

function looseWagons(s: GameState, edgeId: string) {
  const loose = on(s, edgeId);
  expect(loose.every((c) => c.vehicleIds.length === 1)).toBe(true);
  expectApart(s, loose);
  return loose
    .toSorted((a, b) => a.head - b.head)
    .map((c) => s.vehicles[c.vehicleIds[0]]);
}

function coupledTrain(s: GameState, edgeId: string) {
  const trains = on(s, edgeId);
  expect(trains).toHaveLength(1);
  const vehicles = trains[0].vehicleIds.map((id) => s.vehicles[id]);
  expect(vehicles[0].kind).toBe('locomotive');
  expect(vehicles.length).toBeGreaterThan(1);
  return vehicles.slice(1);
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

  it.each(cases)('$id lays out four separate tracks', ({ id, state }) => {
    expect(isTestLevel(id)).toBe(true);
    expect(Object.keys(state.network.edges).toSorted()).toEqual(
      [CURVE_TRACK, TRAIN_TRACK, TURNED_TRACK, VARIANT_TRACK].toSorted(),
    );
  });

  it.each(cases)(
    '$id shows each variant loose on track 1',
    ({ type, state }) => {
      const shown = looseWagons(state, VARIANT_TRACK);
      expect(shown.map((v) => [v.model, v.brakeCab, v.facing, v.load])).toEqual(
        wagonTypeVariants(type).map((v) => [
          v.wagonClass.model,
          v.brakeCab,
          1,
          0,
        ]),
      );
    },
  );

  it.each(cases)(
    '$id turns and loads each variant on track 3',
    ({ type, state }) => {
      const shown = looseWagons(state, TURNED_TRACK);
      expect(
        shown.map((v) => [v.model, v.brakeCab, v.facing, v.cargo]),
      ).toEqual(
        wagonTypeVariants(type).map((v) => [
          v.wagonClass.model,
          v.brakeCab,
          -1,
          v.cargo,
        ]),
      );
      expect(shown.every((v) => v.load > 0 && v.load <= v.capacity)).toBe(true);
    },
  );

  it.each(cases)(
    '$id couples a locomotive and the type on track 2',
    ({ type, state }) => {
      const models = type.classes.map(
        (key) => wagonClasses.find((c) => c.key === key)!.model,
      );
      for (const v of coupledTrain(state, TRAIN_TRACK))
        expect(models).toContain(v.model);
    },
  );

  it.each(cases)(
    '$id runs every variant both ways through the curve',
    ({ type, state }) => {
      const wagons = coupledTrain(state, CURVE_TRACK);
      const variants = wagonTypeVariants(type);
      for (const v of variants)
        expect(
          wagons.some(
            (w) => w.model === v.wagonClass.model && w.brakeCab === v.brakeCab,
          ),
        ).toBe(true);
      expect(new Set(wagons.map((w) => w.facing)).size).toBe(2);
      for (const pose of vehiclePoses(state).filter(
        (p) => p.edgeId === CURVE_TRACK,
      ))
        expect(pose.distance).toBeGreaterThan(CURVE_RUN);
    },
  );
});
