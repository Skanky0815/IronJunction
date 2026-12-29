import { expect, it } from 'vitest';
import { placedBay55 } from '../../src/rendering/bay55-model';
import { bay55Anchors } from '../../src/rendering/bay55-gear';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { BAY55, bay55ServicePoints } from '../../src/shared/bay55-geometry';
import { locomotiveClass } from '../../src/simulation/locomotive-classes';
import { offerFor } from '../../src/simulation/procurement';

it('hält die Radstände der G 5/5 und die Länge über Puffer ein', () => {
  const a = bay55Anchors(0, false, {});
  expect(a['buffer:1:1'].x - a['buffer:-1:1'].x).toBeCloseTo(19.34);
  expect(a['axle:8'].x - a['axle:0'].x).toBeCloseTo(15.21);
  expect(a['axle:8'].x - a['axle:4'].x).toBeCloseTo(6);
  expect(a['axle:7'].x - a['axle:5'].x).toBeCloseTo(3.2);
  expect(a['motion:drive-axle']).toEqual(a['axle:6']);
  for (let i = 0; i < 9; i++) expect(a['wheel:' + i + ':1'].z).toBeCloseTo(0);
  const parts = placedBay55();
  expect(new Set(parts.map((q) => q.id)).size).toBe(parts.length);
});
it.each(['water', 'sand', 'coal'] as const)(
  'legt den Füllpunkt für %s auf das passende Fahrzeugteil',
  (kind) => {
    for (const [i, inlet] of bay55ServicePoints(kind).entries()) {
      const parts = placedBay55(0, false, 0, {}, inlet.part);
      const id = kind === 'water' ? 'water:' + (i ? 1 : -1) : kind;
      const anchor = assemblyAnchor(parts, 'bay55', id)!;
      expect(anchor.x).toBeCloseTo(inlet.position.x);
      expect(anchor.y).toBeCloseTo(inlet.position.y);
      expect(anchor.z).toBeCloseTo(inlet.position.z);
    }
  },
);

it.each([-1, 1])(
  'bewegt alle fünf Kurbeln gemeinsam und dreht die Tendergestelle separat (%i)',
  (sign) => {
    const yaw = sign * 0.06;
    const { rear, front, drive } = BAY55;
    const bogies = {
      [rear]: { x: rear, y: 0, yaw },
      [front]: { x: front, y: 0, yaw: -yaw },
    };
    const a = bay55Anchors(sign * 0.67, false, bogies);
    expect(a['axle:1'].y).toBeCloseTo(0.775 * Math.sin(yaw));
    expect(a['axle:3'].y).toBeCloseTo(-0.775 * Math.sin(yaw));
    for (const side of [-1, 1])
      drive.forEach((x, i) => {
        const pin = a['pin:' + i + ':' + side];
        const center = a['pin:2:' + side];
        expect(pin.x - center.x).toBeCloseTo(x - drive[2]);
        expect(pin.z).toBeCloseTo(center.z);
      });
    expect(a['drawbar:engine'].x - a['drawbar:tender'].x).toBeCloseTo(0.3);
  },
);
it('bietet die G 5/5 der Erstserie für schwere Güterzüge aus Bayern an', () => {
  expect(offerFor(BAY55.model)).toMatchObject({
    price: 128500,
    upkeep: 64.5,
    suppliers: ['bayern'],
  });
  expect(locomotiveClass(BAY55.model)).toMatchObject({
    key: 'bay55',
    fuel: 7500,
    water: 22000,
    maxSpeed: 60,
    power: 1180,
  });
});
