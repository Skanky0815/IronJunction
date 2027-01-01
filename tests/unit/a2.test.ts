import { expect, test } from 'vitest';
import { g10Plate } from '../../src/rendering/g10-plate';
import { g10Load } from '../../src/rendering/g10-load';
import {
  captionRows,
  plateAnchor,
} from '../../src/rendering/goods-wagon-plates';
import { a2Regions } from '../../src/shared/a2';
import { cargoDoorStates } from '../../src/simulation/cargo-doors';
import { wagonClass } from '../../src/simulation/wagon-classes';
import { level, levels } from '../../src/test-levels/levels/a2';

test('A2 captions stay outside both sliding doors and preserve the base wagon', () => {
  for (const region of a2Regions) {
    const plate = g10Plate(false, region);
    expect(plate.mark).toBe(region);
    expect(captionRows(plate).map((row) => row.text)).toEqual(
      region === 'mecklenburg' ? ['8 216', 'G'] : ['12 514', 'Gm'],
    );
    for (const side of [-1, 1])
      expect(plateAnchor(plate, side).x).toBeLessThan(-1.85);
  }
  expect(g10Plate(false).caption?.lines).toEqual(['41 204', 'Gm']);
});

test('both regional A2 wagons use the short frame and a single class', () => {
  const s = level.build();
  const [, m, o] = s.consists[0].vehicleIds.map((id) => s.vehicles[id]);
  expect(m.model).toBe(o.model);
  expect(m.weight).toBe(9.4);
  expect(m.maxSpeed).toBe(60);
  expect(m.facing).toBe(-o.facing);
  for (const wagon of [m, o]) {
    expect(wagon).toMatchObject({ length: 9.3, capacity: 15, brakeCab: false });
    expect(wagonClass(wagon.model)?.suppliers).toContain(wagon.administration);
  }
});

for (const region of a2Regions)
  test(
    region + ' A2 unloads only towards the shed and changes its load',
    () => {
      const sides = ['', '-gegen'].map((suffix) => {
        const s = levels()
          .find((l) => l.id.replace(/^e2e-/, '') === 'a2-' + region + suffix)!
          .build();
        const v = s.vehicles[s.orders[0].vehicleId];
        expect(v.administration).toBe(region);
        expect(g10Load(v)).toBe('partialCrates');
        expect(g10Load({ ...v, load: 10 })).toBe('crates');
        expect(g10Load({ ...v, load: 0 })).toBe('empty');
        const doors = cargoDoorStates(s).get(v.id)!;
        expect(doors.door).toBe(1);
        return doors.doorSide;
      });
      expect(sides.sort()).toEqual([-1, 1]);
    },
  );
