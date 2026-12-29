import { expect, it } from 'vitest';
import { placedT11Parts } from '../../src/rendering/t11-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { cityLayouts } from '../../src/rendering/t11-layout';
import { purchasedVehicle } from '../../src/simulation/procurement';
import { exhaustKind } from '../../src/ui/sound/loco-hearing';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { steamPoints } from '../../src/rendering/steam/steam-points';
import { t5Number, cityNumber } from '../../src/shared/t11-geometry';

const purchase = (
  serial: number,
  key: 't51' | 't51o' | 't52' | 't6' | 't7' | 't8' | 't10' = 't51',
) =>
  purchasedVehicle({
    id: 'kauf-' + serial,
    model: cityLayouts[key].model,
    serial,
    time: 0,
    visit: null,
    pickup: null,
  });

it('trennt bei der T 5.1 Käufe und Dienstloks und lässt ungerade Nummern frei', () => {
  const first = purchase(1);
  expect(first.number).toBe('T 5.1 · 6206');
  expect(t5Number('t51', 1, 'service')).toBe('T 5.1 · 6208');
  expect(purchase(2).number).toBe('T 5.1 · 6210');
  expect(first.purchaseCost).toBe(53000);
  expect(exhaustKind(first)).toBe('tank');
  expect(steamPoints(first).radius).toBe(0.8);
});

it('trennt Oldenburger Kauf- und Dienstnummern auch nach der letzten Lieferung', () => {
  const loco = purchase(1, 't51o');
  expect(loco.number).toBe('T 5.1 · 185');
  expect(purchase(2, 't51o').number).toBe('T 5.1 · 187');
  expect(cityNumber('t51o', 2, 'service')).toBe('T 5.1 · 207');
  const numbers = Array.from({ length: 12 }, (_, i) => [
    cityNumber('t51o', i + 1, 'service'),
    purchase(i + 1, 't51o').number,
  ]).flat();
  expect(new Set(numbers).size).toBe(24);
  expect(loco.purchaseCost).toBe(53000);
  expect(exhaustKind(loco)).toBe('tank');
  expect(steamPoints(loco)).toEqual(steamPoints(purchase(1)));
});

it('vergibt bei der T 5.2 ungerade Nummern für Kauf und Dienst', () => {
  const first = purchase(1, 't52');
  expect(first.number).toBe('T 5.2 · 6207');
  expect(t5Number('t52', 1, 'service')).toBe('T 5.2 · 6209');
  expect(purchase(2, 't52').number).toBe('T 5.2 · 6211');
  expect(first.purchaseCost).toBe(56500);
  expect(exhaustKind(first)).toBe('tank');
  expect(steamPoints(first).radius).toBe(0.8);
});
it('trennt die Berliner T 6 von der Nummernreihe der T 5', () => {
  const first = purchase(1, 't6');
  expect(first.number).toBe('T 6 · 2201');
  expect(cityNumber('t6', 1, 'service')).toBe('T 6 · 2202');
  expect(purchase(2, 't6').number).toBe('T 6 · 2203');
  expect(first.purchaseCost).toBe(79000);
  expect(exhaustKind(first)).toBe('tank');
  expect(steamPoints(first).radius).toBe(0.75);
});
it('vergibt für die T 7 eigene Nummern und taktet den Tenderlokauspuff nach den Kuppelrädern', () => {
  const first = purchase(1, 't7');
  expect(first.number).toBe('T 7 · 6209');
  expect(cityNumber('t7', 1, 'service')).toBe('T 7 · 6210');
  expect(purchase(2, 't7').number).toBe('T 7 · 6211');
  expect(first.purchaseCost).toBe(42000);
  expect(exhaustKind(first)).toBe('tank');
  expect(steamPoints(first).radius).toBe(0.665);
});
it('trennt Kauf- und Dienstnummern der T 8 und verwendet den Takt der 1,35-m-Räder', () => {
  const v = purchase(1, 't8');
  expect(v.number).toBe('T 8 · 6210');
  expect(cityNumber('t8', 1, 'service')).toBe('T 8 · 6211');
  expect(purchase(2, 't8').number).toBe('T 8 · 6212');
  expect(v.purchaseCost).toBe(45500);
  expect(v.operatingCost).toBe(23);
  expect(exhaustKind(v)).toBe('tank');
  expect(steamPoints(v).radius).toBe(0.675);
});
it('trennt Kauf- und Dienstnummern der T 10 und verwendet den Takt der 1,75-m-Räder', () => {
  const v = purchase(1, 't10');
  expect(v.number).toBe('T 10 · 6213');
  expect(cityNumber('t10', 1, 'service')).toBe('T 10 · 6214');
  expect(purchase(2, 't10').number).toBe('T 10 · 6215');
  expect(v.purchaseCost).toBe(76000);
  expect(v.operatingCost).toBe(38);
  expect(exhaustKind(v)).toBe('express');
  expect(steamPoints(v).radius).toBe(0.875);
});
it.each([
  ['t10', 1, 8],
  ['t10', -1, 8],
  ['t8', 1, 3.4],
  ['t8', -1, 3.4],
  ['t7', 1, 3.7],
  ['t7', -1, 3.7],
  ['t6', 1, 9],
  ['t6', -1, 9],
  ['t51o', 1, 6.8],
  ['t51o', -1, 6.8],
  ['t51', 1, 6.8],
  ['t51', -1, 6.8],
  ['t52', 1, 6.95],
  ['t52', -1, 6.95],
] as const)(
  'legt Schienenstöße von %s bei Richtung %i auf die Radachsen',
  (key, facing, span) => {
    const parts = placedT11Parts(
      facing === 1 ? 0 : Math.PI,
      false,
      undefined,
      key,
    );
    const axes = axlesOf({ ...purchase(1, key), facing });
    expect(axes).toHaveLength(
      key === 't8' || key === 't7' ? 3 : key === 't6' || key === 't10' ? 5 : 4,
    );
    for (const [i, x] of axes.entries())
      expect(assemblyAnchor(parts, 't11', 'wheel:' + i + ':1')!.x).toBeCloseTo(
        x,
      );
    expect(Math.max(...axes) - Math.min(...axes)).toBeCloseTo(span);
  },
);
