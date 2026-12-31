import { describe, expect, it } from 'vitest';
import { boardStack, timberMotion } from '../../src/rendering/timber-handling';

describe('Holzverladung', () => {
  it.each(['logs', 'boards'] as const)(
    'führt %s zu zweit in beiden Richtungen',
    (goods) => {
      const out = timberMotion(goods, 2, false, 0, 1.8);
      expect(out.filter((p) => p.id.endsWith(':torso'))).toHaveLength(2);
      expect(out).toEqual(timberMotion(goods, 6, true, 0, 1.8));
      expect(
        timberMotion(goods, 6, false, 0, 1.8).some(
          (p) => p.id === 'timber:' + goods,
        ),
      ).toBe(false);
    },
  );

  it('hält den Stamm auf den Ladehölzern', () => {
    let last = 0;
    for (const t of [0, 1, 2, 3, 4, 5]) {
      const parts = timberMotion('logs', t, false, 0.3, 1.8);
      const { y, z } = parts.find((p) => p.id === 'timber:logs')!.position;
      expect(y).toBeGreaterThan(last);
      last = y;
      expect(
        ((z - 0.3) * 2.17 + (y - 3.65) * 1.8) / Math.hypot(2.17, 1.8),
      ).toBeCloseTo(0.21, 6);
    }
  });

  it('stapelt zwölf Bretter auf zwei Unterlagen', () => {
    expect(boardStack(0)).toHaveLength(2);
    expect(boardStack(0.5)).toHaveLength(8);
    expect(boardStack(1)).toHaveLength(14);
  });
});

import { craneMotion } from '../../src/rendering/board-crane';
import { rampStock, rampUnit } from '../../src/rendering/ramp-freight';

it.each([true, false])(
  'setzt das Holzbündel auf Schienenhöhe plus Ladeboden ab (Rundholz %s)',
  (logs) => {
    const bundle = (time: number) =>
      craneMotion(time, 0.59, 1.63, 0.4, logs).find(
        (p) => p.id === 'board-crane:bundle',
      )?.position;
    expect(bundle(1.9)?.z).toBeCloseTo(0.99);
    expect(bundle(1.9)?.y).toBeCloseTo(5.9);
    expect(bundle(10.55)?.z).toBeCloseTo(2.03);
    expect(bundle(10.55)?.y).toBeCloseTo(0);
    expect(bundle(11)).toBeUndefined();
  },
);

it.each([
  'Ziegel',
  'Dachpfannen',
  'Konserven',
  'Leere Stückgutkisten',
  'Fleisch',
] as const)('legt %s in sechs Portionen an der Rampe ab', (goods) => {
  expect(rampStock(goods, 0)).toEqual([]);
  expect(rampStock(goods, 0.5)).toHaveLength(3 * rampUnit(goods).length);
  expect(rampStock(goods, 1)).toHaveLength(6 * rampUnit(goods).length);
});
