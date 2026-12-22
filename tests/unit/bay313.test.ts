import { vehicleTailAnchors } from '../../src/rendering/vehicle-tail-anchors';
import { levels } from '../../src/test-levels/levels/bay313';
import { trainBrakemen } from '../../src/simulation/train-brakemen';
import {
  mountAlong,
  shunterWagon,
} from '../../src/simulation/shunter-uncoupling';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { expect, it } from 'vitest';
import {
  flatWagonAnchors,
  placedFlatWagon,
} from '../../src/rendering/flat-wagon-model';
import { brakeCabMount } from '../../src/rendering/brake-cab-interior';
import { flatWagonSpec } from '../../src/rendering/flat-wagon-spec';
import { flatWagonLoad } from '../../src/rendering/flat-wagon-vehicle';
import { bay313Wagon } from '../../src/test-levels/levels/bay313';

it.each(['bay313', 'bay313-cab'] as const)(
  'prüft Ladefläche, Bremsstand und einseitige Türen für %s',
  (variant) => {
    const cab = variant === 'bay313-cab';
    const s = flatWagonSpec(variant);
    const anchors = flatWagonAnchors(variant);
    expect(anchors['buffer:1:1'].x - anchors['buffer:-1:1'].x).toBeCloseTo(
      8.224,
      3,
    );
    expect(anchors['axle:1'].x - anchors['axle:-1'].x).toBeCloseTo(3.59);
    expect(s.halfDeck * 2).toBeCloseTo(cab ? 6.54 : 6.94);
    expect(s.halfDeck + s.bodyShift).toBeCloseTo(3.47);
    const parts = placedFlatWagon(variant, 'empty', 0, 1, 1);
    expect(!!brakeCabMount(parts)).toBe(cab);
    for (const d of [-1, 1])
      for (const e of [-1, 1]) {
        const door = parts.find(
          (p) => p.id === 'flat:bay313:door:' + d + ':' + e,
        )!;
        expect(door.angle).toBeCloseTo(d > 0 ? (-e * Math.PI) / 2 : 0);
      }
    const wagon = bay313Wagon(cab, 'coal');
    expect(flatWagonLoad(wagon)).toEqual({ bulk: 'coal', fill: 1 });
    expect(flatWagonLoad({ ...wagon, cargo: 'Rundholz' })).toBe('empty');
  },
);

it('besetzt das hintere Bremserhaus und lässt den ungebremsten Wagen frei', () => {
  const s = levels()[0].build(),
    c = s.consists[0];
  expect(c.target).not.toBeNull();
  expect(trainBrakemen(s, c).map((m) => m.vehicleId)).toContain('bay313cab-2');
  expect(
    vehicleBrakemanParts(s.vehicles['bay313cab-2'], 1).some(
      (p) => p.id === 'personnel:brakeman:head',
    ),
  ).toBe(true);
  expect(vehicleBrakemanParts(s.vehicles['bay313-1'], 1)).toHaveLength(0);
});
it.each([1, -1] as const)(
  'setzt den Rangierer am Ende %i auf die Bühne oder den Tritt',
  (end) => {
    const s = levels()[end === 1 ? 1 : 2].build(),
      c = s.consists[0];
    expect(c.target).not.toBeNull();
    const mount = shunterWagon(s, c)!;
    expect(mount.end).toBe(end);
    const v = s.vehicles[mount.id],
      anchor = shunterAnchor(v, end)!;
    expect(anchor.z).toBe(end === 1 ? 1.2 : 0.6);
    expect(mountAlong(s, c.vehicleIds, mount)).toBeCloseTo(
      v.length / 2 - anchor.x * v.facing,
    );
  },
);

it('setzt die Schlusstafeln nur am Hausende vor die Bühne auf die Pufferbohle', () => {
  const cab = bay313Wagon(true),
    plain = bay313Wagon(false);
  const upper = vehicleTailAnchors(cab, 1).upper;
  expect(upper.map((a) => a.y)).toEqual([-1.2, 1.2]);
  for (const anchor of upper) {
    expect(anchor.x).toBeGreaterThan(3.867);
    expect(anchor.x).toBeLessThan(cab.length / 2);
    expect(anchor.z).toBeCloseTo(1.21);
  }
  expect(vehicleTailAnchors(cab, -1)).toEqual(vehicleTailAnchors(plain, -1));
  expect(vehicleTailAnchors(cab, 1).disc).toEqual(
    vehicleTailAnchors(plain, 1).disc,
  );
});
