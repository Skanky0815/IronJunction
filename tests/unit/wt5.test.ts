import { expect, it } from 'vitest';
import { placedWt5 } from '../../src/rendering/wt5-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { WT5, wt5ServicePoints } from '../../src/shared/wt5-geometry';
import { offerFor } from '../../src/simulation/procurement';
it('liefert die T 5 ausschließlich aus Württemberg', () => {
  expect(offerFor(WT5.model)).toMatchObject({
    price: 69500,
    upkeep: 35,
    suppliers: ['wuerttemberg'],
  });
});
it.each([0, Math.PI])(
  'hält die Puffer und fünf Radsätze der T 5 bei Winkel %f am Fahrzeug',
  (angle) => {
    const parts = placedWt5(angle);
    const at = (key: string) => assemblyAnchor(parts, 'wt5', key)!;
    expect(new Set(parts.map((q) => q.id)).size).toBe(parts.length);
    expect(at('buffer:1:1').x - at('buffer:-1:1').x).toBeCloseTo(
      12.2 * Math.cos(angle),
    );
    expect(at('axle:4').x - at('axle:0').x).toBeCloseTo(8.7 * Math.cos(angle));
    expect(at('axle:3').x - at('axle:1').x).toBeCloseTo(4 * Math.cos(angle));
    expect(at('motion:drive-axle')).toEqual(at('axle:2'));
    for (let i = 0; i < 5; i++)
      expect(at('wheel:' + i + ':1').z).toBeCloseTo(0);
  },
);
it.each(['water', 'coal', 'sand'] as const)(
  'verbindet bei der T 5 die Versorgung mit %s mit der passenden Luke',
  (kind) => {
    const parts = placedWt5();
    for (const [i, q] of wt5ServicePoints(kind).entries()) {
      const key = kind === 'water' ? 'water:' + (i ? 1 : -1) : kind;
      expect(assemblyAnchor(parts, 'wt5', key)).toEqual(q.position);
    }
  },
);
