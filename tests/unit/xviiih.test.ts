import { expect, it } from 'vitest';
import { placedXviiih } from '../../src/rendering/xviiih-model';
import { xviiihAnchors } from '../../src/rendering/xviiih-gear';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { XVIIIH, xviiihServicePoints } from '../../src/shared/xviiih-geometry';
import { locomotiveClass } from '../../src/simulation/locomotive-classes';
import { offerFor } from '../../src/simulation/procurement';

it('hält die Radstände der XVIII H und die Länge über Puffer ein', () => {
  const a = xviiihAnchors(0, false, {});
  expect(a['buffer:1:1'].x - a['buffer:-1:1'].x).toBeCloseTo(22.15);
  expect(a['axle:9'].x - a['axle:0'].x).toBeCloseTo(18.525);
  expect(a['axle:9'].x - a['axle:4'].x).toBeCloseTo(11.375);
  expect(a['axle:7'].x - a['axle:5'].x).toBeCloseTo(4.1);
  expect(a['motion:drive-axle']).toEqual(a['axle:6']);
  for (let i = 0; i < 10; i++) expect(a['wheel:' + i + ':1'].z).toBeCloseTo(0);
  const parts = placedXviiih();
  expect(new Set(parts.map((q) => q.id)).size).toBe(parts.length);
});
it.each(['water', 'sand', 'coal'] as const)(
  'legt den Füllpunkt für %s auf das passende Fahrzeugteil',
  (kind) => {
    for (const [i, inlet] of xviiihServicePoints(kind).entries()) {
      const parts = placedXviiih(0, false, 0, {}, inlet.part);
      const id = kind === 'water' ? 'water:' + (i ? 1 : -1) : kind;
      const anchor = assemblyAnchor(parts, 'xviiih', id)!;
      expect(anchor.x).toBeCloseTo(inlet.position.x);
      expect(anchor.y).toBeCloseTo(inlet.position.y);
      expect(anchor.z).toBeCloseTo(inlet.position.z);
    }
  },
);

it.each([-1, 1])(
  'bewegt drei Kurbeln gemeinsam und nur das vordere Tenderdrehgestell (%i)',
  (sign) => {
    const yaw = sign * 0.06;
    const { rear, front, drive } = XVIIIH;
    const bogies = {
      [rear]: { x: rear, y: 0, yaw },
      [front]: { x: front, y: 0, yaw: -yaw },
    };
    const a = xviiihAnchors(sign * 0.67, false, bogies);
    expect(a['axle:1'].y).toBeCloseTo(0);
    expect(a['axle:3'].y).toBeCloseTo(-0.8 * Math.sin(yaw));
    for (const side of [-1, 1])
      drive.forEach((x, i) => {
        const pin = a['pin:' + i + ':' + side];
        const center = a['pin:1:' + side];
        expect(pin.x - center.x).toBeCloseTo(x - drive[1]);
        expect(pin.z).toBeCloseTo(center.z);
      });
    expect(a['drawbar:engine'].x - a['drawbar:tender'].x).toBeCloseTo(0.07);
  },
);
it('bietet die XVIII H für sächsische Schnellzüge an', () => {
  expect(offerFor(XVIIIH.model)).toMatchObject({
    price: expect.any(Number),
    upkeep: expect.any(Number),
    suppliers: ['sachsen'],
  });
  expect(locomotiveClass(XVIIIH.model)).toMatchObject({
    key: 'xviiih',
    fuel: 7000,
    water: 31000,
    maxSpeed: 120,
    power: 1250,
  });
});
