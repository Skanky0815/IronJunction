import { coverPosition, wagonCover } from '../../src/rendering/bay309-cover';
import { vehicleTailAnchors } from '../../src/rendering/vehicle-tail-anchors';
import { levels } from '../../src/test-levels/levels/bay309';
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
import { bay309Wagon } from '../../src/test-levels/levels/bay309';

it.each(['bay309', 'bay309-cab'] as const)(
  'prüft Ladefläche, Bremsstand und einseitige Türen für %s',
  (variant) => {
    const cab = variant === 'bay309-cab';
    const s = flatWagonSpec(variant);
    const anchors = flatWagonAnchors(variant);
    expect(anchors['buffer:1:1'].x - anchors['buffer:-1:1'].x).toBeCloseTo(
      7.924,
      3,
    );
    expect(anchors['axle:1'].x - anchors['axle:-1'].x).toBeCloseTo(3.59);
    expect(s.halfDeck * 2).toBeCloseTo(cab ? 6.01 : 6.61);
    expect(s.halfDeck + s.bodyShift).toBeCloseTo(3.305);
    const parts = placedFlatWagon(variant, 'empty', 0, 1, 1);
    expect(!!brakeCabMount(parts)).toBe(cab);
    for (const d of [-1, 1])
      for (const e of [-1, 1]) {
        const door = parts.find(
          (p) => p.id === 'flat:bay309:door:' + d + ':' + e,
        )!;
        expect(door.angle).toBeCloseTo(d > 0 ? (-e * Math.PI) / 2 : 0);
      }
    const wagon = bay309Wagon(cab, 'coal');
    expect(flatWagonLoad(wagon)).toEqual({ bulk: 'coal', fill: 1 });
    expect(flatWagonLoad({ ...wagon, cargo: 'Rundholz' })).toBe('empty');
  },
);

it('besetzt das hintere Bremserhaus und lässt den ungebremsten Wagen frei', () => {
  const s = levels()[0].build(),
    c = s.consists[0];
  expect(c.target).not.toBeNull();
  expect(trainBrakemen(s, c).map((m) => m.vehicleId)).toContain('bay309cab-2');
  expect(
    vehicleBrakemanParts(s.vehicles['bay309cab-2'], 1).some(
      (p) => p.id === 'personnel:brakeman:head',
    ),
  ).toBe(true);
  expect(vehicleBrakemanParts(s.vehicles['bay309-1'], 1)).toHaveLength(0);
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
    expect(anchor.z).toBe(end === 1 ? 1.202 : 0.6);
    expect(mountAlong(s, c.vehicleIds, mount)).toBeCloseTo(
      v.length / 2 - anchor.x * v.facing,
    );
  },
);

it('setzt die Schlusstafeln nur am Hausende vor die Bühne auf die Pufferbohle', () => {
  const cab = bay309Wagon(true),
    plain = bay309Wagon(false);
  const upper = vehicleTailAnchors(cab, 1).upper;
  expect(upper.map((a) => a.y)).toEqual([-1.2, 1.2]);
  for (const anchor of upper) {
    expect(anchor.x).toBeGreaterThan(3.567);
    expect(anchor.x).toBeLessThan(cab.length / 2);
    expect(anchor.z).toBeCloseTo(1.21);
  }
  expect(vehicleTailAnchors(cab, -1)).toEqual(vehicleTailAnchors(plain, -1));
  expect(vehicleTailAnchors(cab, 1).disc).toEqual(
    vehicleTailAnchors(plain, 1).disc,
  );
});
it('behält die Wagendecke pro Nummer bei und rafft sie im Leerzustand', () => {
  const v = bay309Wagon(true, 'coal', 2);
  expect(wagonCover(v, [])).toBe(1);
  expect(wagonCover({ ...v, load: 0 }, [])).toBe(0);
  expect(wagonCover(bay309Wagon(false, 'gravel', 1), [])).toBeUndefined();
  for (const variant of ['bay309', 'bay309-cab'] as const) {
    for (const spread of [undefined, 0, 0.5, 1]) {
      const parts = placedFlatWagon(variant, 'empty', 0, 0, 0, spread);
      expect(parts.some((p) => p.id === 'flat:bay309:cover')).toBe(
        spread !== undefined,
      );
    }
  }
});
it('öffnet die Plane zuerst und schließt sie erst zum Ladeende', () => {
  const positions = (operation: 'load' | 'unload') =>
    [75, 73.5, 72, 3, 1.5, 0].map((remaining) =>
      coverPosition({ operation, duration: 75, remaining }),
    );
  expect(positions('load')).toEqual([0, 0, 0, 0, 0.5, 1]);
  expect(positions('unload')).toEqual([1, 0.5, 0, 0, 0, 0]);
});
