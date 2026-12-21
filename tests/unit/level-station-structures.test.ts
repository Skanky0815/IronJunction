import { expect, it } from 'vitest';
import { stationKeys } from '../../src/shared/district';
import { startStation } from '../../src/simulation/district';
import { levelData } from '../../src/levels/catalog';
import { hall, arch } from '../../src/levels/westhafen/structures';
import { structureParts } from '../../src/rendering/structure-models';
import { structureExample } from '../../src/review/asset-lab-structures';
import { bridgeGeometry } from '../../src/rendering/westhafen-steel-arch';
import { hallGeometry } from '../../src/rendering/westhafen-hall';
import { firstSigns } from '../../src/rendering/westhafen-platforms';
import { resolveLocation } from '../../src/rendering/object-placement';

it.each(stationKeys)('%s plant nur die eigenen Baugruppen', (id) => {
  const n = startStation(id, false).network;
  const { objects, scenery } = levelData(id).map;
  const items = [...objects, ...(scenery?.layout?.(n) ?? [])];
  const variants: string[] = [];
  for (const item of items) {
    if (
      (item.kind !== 'structure' && item.kind !== 'model') ||
      !('design' in item)
    )
      continue;
    variants.push(item.variant);
    const sample = structureExample(item.variant);
    expect('design' in sample && sample.design).toBe(item.design);
    expect(structureParts(item).length).toBeGreaterThan(0);
  }
  expect(variants.sort()).toEqual(
    id === 'westhafen'
      ? [
          'access',
          'hall',
          'portal',
          'square',
          'stairs',
          'steelArch',
          'steelTruss',
          'steelTruss',
          'street',
          'throughHall',
        ]
      : [],
  );
});

it('verteilt Binder, Schilder und Stegabgänge nach demselben Hallenplan', () => {
  const design = {
    ...hall,
    length: 77,
    spacing: 6,
    bayLength: 10,
    lift: 2.5,
    rise: 4,
    labels: ['A', 'B'] as const,
    signFrames: [1, 4, 9],
  };
  const g = hallGeometry(design);
  expect(g.count).toBe(8);
  expect(g.tie).toBeCloseTo(9.16);
  const parts = structureParts({ variant: 'throughHall', design });
  expect(parts.find((p) => p.id === 'truss:8')?.origin.x).toBe(38.5);
  expect(parts.find((p) => p.id === 'entrance-supports')?.origin.x).toBeCloseTo(
    -34.9,
  );
  expect(firstSigns(design)).toHaveLength(4);
  expect(firstSigns(design)[2]).toEqual({ x: 0, y: -6.45, text: 'A' });
  const stairs = structureParts({ variant: 'stairs', design });
  expect(stairs.find((p) => p.id === 'B:walk')?.origin.y).toBeCloseTo(6.55);
  expect(hallGeometry(hall).half).toBe(120);
  expect(() => hallGeometry({ ...design, bayLength: 0 })).toThrow(RangeError);
});
it.each(['steelArch', 'steelTruss'] as const)(
  '%s verbindet beide Enden bei eigener Spannweite',
  (variant) => {
    const design = {
      ...arch,
      length: 84,
      spacing: 0,
      clearance: 3.5,
      deck: 8,
      rise: 12,
      panels: 12,
    };
    const g = bridgeGeometry(design);
    expect(g.axis(0)).toBe(-42);
    expect(g.axis(12)).toBe(42);
    expect(g.joint(6, 1)).toMatchObject({ x: 0, y: 3.5 });
    expect(g.rise(6)).toBeCloseTo(20.72);
    expect(g.top).toBe(20);
    expect(structureParts({ variant, design })[0].shapes[0]).toMatchObject({
      kind: 'box',
      size: { x: 85.5, y: expect.closeTo(8.64, 10) },
    });
    expect(() => bridgeGeometry({ ...design, panels: 7 })).toThrow(RangeError);
  },
);
it('legt einen unabhängigen Vorplatz relativ zum eigenen Standort an', () => {
  const n = startStation('westhafen', false).network;
  const loc = resolveLocation(n, {
    origin: 'quay',
    x: 0,
    y: 0,
    z: 3,
    angle: 0.5,
  })!;
  expect(loc.angle).toBeCloseTo(n.quay!.angle + 0.5);
  expect(loc.z).toBe(3);
  const parts = structureParts({
    variant: 'square',
    design: {
      surfaces: [
        {
          x: 3,
          y: 7,
          z: 0,
          width: 16,
          depth: 9,
          height: 0.1,
          color: 123,
          material: 'paving',
        },
      ],
      fixtures: [
        {
          kind: 'bench',
          id: 'bank',
          origin: { x: 6, y: 9, z: 0.1 },
          yaw: Math.PI,
        },
      ],
      people: [],
    },
  });
  expect(parts).toHaveLength(2);
  expect(parts[0].shapes[0]).toMatchObject({
    from: { x: 3, y: 7 },
    size: { x: 16, y: 9 },
  });
  expect(parts[1]).toMatchObject({
    id: 'bank',
    yaw: Math.PI,
    origin: { x: 6, y: 9, z: 0.1 },
  });
});
