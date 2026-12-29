import { expect, it } from 'vitest';
import { placedT11Parts } from '../../src/rendering/t11-model';
import { placedT11MovingParts } from '../../src/rendering/t11-moving-parts';
import { T11_REST } from '../../src/rendering/t11-motion';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { cityLayouts } from '../../src/rendering/t11-layout';
import { purchasedVehicle } from '../../src/simulation/procurement';
import { exhaustKind } from '../../src/ui/sound/loco-hearing';
import { steamPoints } from '../../src/rendering/steam/steam-points';
import { t91Number } from '../../src/shared/t11-geometry';

it.each([0, Math.PI])(
  'setzt die Laufachse der T 9.1 hinter die Kuppelachsen bei %f',
  (angle) => {
    const motion = { ...T11_REST, rotation: 1.2 };
    const parts = placedT11Parts(angle, false, motion, 't91');
    const x = (key: string) =>
      assemblyAnchor(parts, 't11', key)!.x * Math.cos(angle);
    expect(x('buffer:1:1') - x('buffer:-1:1')).toBeCloseTo(11.32);
    expect(x('wheel:3:1')).toBeLessThan(x('wheel:0:1'));
    expect(x('motion:drive-axle')).toBeCloseTo(x('wheel:1:1'));
    for (const moving of placedT11MovingParts(angle, motion, false, 't91')) {
      const model = parts.find((q) => q.id === moving.id);
      expect(model?.position).toEqual(moving.position);
      expect(model?.shapes).toEqual(moving.shapes);
    }
  },
);

it('trennt Dienst- und Kaufnummern und verwendet den Tenderlokschlag', () => {
  const purchase = (serial: number) =>
    purchasedVehicle({
      id: 'kauf-' + serial,
      model: cityLayouts.t91.model,
      serial,
      time: 0,
      visit: null,
      pickup: null,
    });
  const first = purchase(1);
  expect(first.number).toBe('T 9.1 · 7270');
  expect(t91Number(1, 'service')).toBe('T 9.1 · 7271');
  expect(purchase(2).number).toBe('T 9.1 · 7272');
  expect(first.purchaseCost).toBeGreaterThan(0);
  expect(exhaustKind(first)).toBe('tank');
  expect(steamPoints(first).radius).toBe(0.675);
});
