import { expect, it } from 'vitest';
import { placedG34h } from '../../src/rendering/g34h-model';
import { g34hAnchors } from '../../src/rendering/g34h-gear';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { G34H, g34hServicePoints } from '../../src/shared/g34h-geometry';
import { locomotiveClass } from '../../src/simulation/locomotive-classes';
import { offerFor } from '../../src/simulation/procurement';

it('hält die Radstände der G 3/4 H und die Länge über Puffer ein', () => {
  const a = g34hAnchors(0, false, {});
  expect(a['buffer:1:1'].x - a['buffer:-1:1'].x).toBeCloseTo(17.5);
  expect(a['axle:6'].x - a['axle:0'].x).toBeCloseTo(14.05);
  expect(a['axle:6'].x - a['axle:3'].x).toBeCloseTo(6.7);
  expect(a['axle:5'].x - a['axle:3'].x).toBeCloseTo(4);
  expect(a['motion:drive-axle'].x).toBeCloseTo(1.83);
  for (let i = 0; i < 7; i++) expect(a['wheel:' + i + ':1'].z).toBeCloseTo(0);
  const parts = placedG34h();
  expect(new Set(parts.map((q) => q.id)).size).toBe(parts.length);
});
it.each(['water', 'sand', 'coal'] as const)(
  'legt den Füllpunkt für %s auf das passende Fahrzeugteil',
  (kind) => {
    for (const [i, inlet] of g34hServicePoints(kind).entries()) {
      const parts = placedG34h(0, false, 0, {}, inlet.part);
      const id = kind === 'water' ? 'water:' + (i ? 1 : -1) : kind;
      const anchor = assemblyAnchor(parts, 'g34h', id)!;
      expect(anchor.x).toBeCloseTo(inlet.position.x);
      expect(anchor.y).toBeCloseTo(inlet.position.y);
      expect(anchor.z).toBeCloseTo(inlet.position.z);
    }
  },
);

it.each([-1, 1])('lenkt nur den Vorläufer aus, Richtung %i', (sign) => {
  const x = G34H.leading,
    yaw = sign * 0.05;
  const bogies = { [x]: { x, y: 0.04 * sign, yaw } };
  const parts = placedG34h(0, false, 0, { bogies });
  const axle = (x: number) => parts.find((q) => q.id === 'g34h:axle:' + x)!;
  expect(axle(x).angle).toBeCloseTo(yaw);
  for (const x of G34H.axles.slice(0, -1)) expect(axle(x).angle).toBeCloseTo(0);
  const a = g34hAnchors(sign * 0.67, false, bogies);
  expect(a['axle:6'].y).toBeCloseTo(sign * 0.04);
  expect(a['pin:2:1'].x - a['pin:0:1'].x).toBeCloseTo(4);
  expect(a['drawbar:engine'].x - a['drawbar:tender'].x).toBeCloseTo(0.3);
});
it('bietet die G 3/4 H für Güterzüge und Übergaben in Bayern an', () => {
  expect(offerFor(G34H.model)).toMatchObject({
    price: 105000,
    upkeep: 52.5,
    suppliers: ['bayern'],
  });
  expect(locomotiveClass(G34H.model)).toMatchObject({
    fuel: 6000,
    water: 18200,
    maxSpeed: 65,
    categories: ['Dg', 'Ng', 'Üb', 'Lz'],
  });
});
