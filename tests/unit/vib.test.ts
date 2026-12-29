import { expect, it } from 'vitest';
import { placedVib } from '../../src/rendering/vib-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { VIB, vibServicePoints } from '../../src/shared/vib-geometry';
import { offerFor } from '../../src/simulation/procurement';
it('liefert die VI b aus Baden', () => {
  expect(offerFor(VIB.model)).toMatchObject({
    price: 65500,
    upkeep: 33,
    suppliers: ['baden'],
  });
});
it.each([0, Math.PI])(
  'hält die Puffer und fünf Radsätze der VI b bei Winkel %f am Fahrzeug',
  (angle) => {
    const parts = placedVib(angle);
    const at = (key: string) => assemblyAnchor(parts, 'vib', key)!;
    expect(new Set(parts.map((q) => q.id)).size).toBe(parts.length);
    expect(at('buffer:1:1').x - at('buffer:-1:1').x).toBeCloseTo(
      11.764 * Math.cos(angle),
    );
    expect(at('axle:4').x - at('axle:0').x).toBeCloseTo(8.4 * Math.cos(angle));
    expect(at('axle:3').x - at('axle:1').x).toBeCloseTo(3.4 * Math.cos(angle));
    expect(at('motion:drive-axle')).toEqual(at('axle:2'));
    for (let i = 0; i < 5; i++)
      expect(at('wheel:' + i + ':1').z).toBeCloseTo(0);
  },
);
it.each(['water', 'coal', 'sand'] as const)(
  'verbindet bei der VI b die Versorgung mit %s mit der passenden Luke',
  (kind) => {
    const parts = placedVib();
    for (const [i, q] of vibServicePoints(kind).entries()) {
      const key = kind === 'water' ? 'water:' + (i ? 1 : -1) : kind;
      expect(assemblyAnchor(parts, 'vib', key)).toEqual(q.position);
    }
  },
);
