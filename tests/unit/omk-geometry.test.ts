import { describe, expect, it } from 'vitest';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { placedOmkParts, omkParts } from '../../src/rendering/omk-model';
import { omkSidePlanks, omkInnerMetal } from '../../src/rendering/omk-interior';
import { heapHeight } from '../../src/rendering/cargo-bed';
import { OMK_LOAD_BED } from '../../src/rendering/omk-loads';

const loadHeight = (x: number, y: number) => heapHeight(OMK_LOAD_BED, x, y);
import { OMK } from '../../src/rendering/omk-geometry';
import {
  omkFill,
  omkVehicleVariant,
} from '../../src/rendering/omk-vehicle-layout';
import { box } from '../../src/rendering/platform-primitives';
import { omkGameSetup } from '../../src/review/omk-game-setup';

for (const variant of ['cab', 'platform'] as const)
  describe(`Omk ${variant}`, () => {
    it.each([0, Math.PI / 7, Math.PI])(
      'behält Pufferabstand und Achsstand bei %s',
      (angle) => {
        const parts = placedOmkParts(variant, angle);
        const front = assemblyAnchor(parts, 'omk', 'bufferFrontRight')!;
        const rear = assemblyAnchor(parts, 'omk', 'bufferRearRight')!;
        expect(Math.hypot(front.x - rear.x, front.y - rear.y)).toBeCloseTo(
          OMK.length,
          8,
        );
        const a = assemblyAnchor(parts, 'omk', 'wheel:-1:1')!;
        const b = assemblyAnchor(parts, 'omk', 'wheel:1:1')!;
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(4, 8);
        expect(a.z).toBe(0);
        expect(assemblyAnchor(parts, 'omk', 'shunterFrontLeft')?.z).toBe(0.685);
      },
    );
  });
it('färbt nur die Innenfläche grau und behält braune Oberkanten', () => {
  const plank = omkSidePlanks(0, 1, 1)[0];
  expect(Object.keys(plank.faceStyles!)).toEqual(['yMin']);
  expect(plank.material).toBe('wagonWood');
  const rail = omkInnerMetal(box(0, 0, 0, 1, 1, 1, 0x784c3c), 'yMax');
  expect(Object.keys(rail.faceStyles!)).toEqual(['yMax']);
  expect(rail.color).toBe(0x784c3c);
});
it('überhöht volle Ladung mittig und hält die Ränder unter der Bordkante', () => {
  expect(loadHeight(0, 0)).toBeGreaterThan(OMK.wallTop);
  expect(loadHeight(0, 1.12) + 0.165).toBeLessThan(OMK.wallTop);
});
it('verwendet Warenart und Füllstand der echten Fahrzeuge', () => {
  const s = omkGameSetup();
  expect(omkVehicleVariant(s.vehicles['wagen-01'])).toBe('platform');
  expect(omkVehicleVariant(s.vehicles['wagen-02'])).toBe('platformGravel');
  expect(omkVehicleVariant(s.vehicles['wagen-03'])).toBe('cabCoal');
  expect(omkFill(s.vehicles['wagen-02'])).toBe(1);
});

it('behält den abgenommenen Kastenanschluss am Bremserhaus', () => {
  const parts = omkParts('cab');
  const side = parts.find((p) => p.id === 'omk:side:1')!;
  const cab = parts.find((p) => p.id === 'omk:brake-cab')!;
  const cabinStart = cab.origin.x + 3.29;
  const wallEnd = Math.max(
    ...side.shapes
      .filter((s) => s.kind === 'box' && s.material === 'wagonWood')
      .map((s) => (s.kind === 'box' ? s.from.x + s.size.x : -Infinity)),
  );
  const floor = parts.find((p) => p.id === 'omk:floor')!.shapes[0];
  expect(wallEnd).toBeCloseTo(OMK.bodyLength / 2);
  expect(cab.origin.x).toBe(0);
  expect(wallEnd - cabinStart).toBeCloseTo(0.06);
  expect(
    floor.kind === 'box' && floor.from.x + floor.size.x >= cabinStart,
  ).toBe(true);
});

it.each(['cab', 'platform'] as const)(
  'supports the lowered %s deck on the frame and aligns the shunter step',
  (variant) => {
    const parts = omkParts(variant);
    const deck = parts.find((p) => p.id === 'omk:brake-platform')!.shapes[0];
    expect(deck.kind).toBe('box');
    if (deck.kind !== 'box') throw Error('Deck missing');
    expect(deck.from.z).toBeCloseTo(1.225);
    expect(deck.from.z + deck.size.z).toBeCloseTo(1.305);
    expect(deck.size.y).toBeCloseTo(2.5);
    if (variant === 'cab') {
      const cab = parts.find((p) => p.id === 'omk:brake-cab')!;
      const walls = cab.shapes.filter(
        (s) => s.kind === 'box' && s.material === 'wagonCabWood',
      );
      const bottom = Math.min(
        ...walls.map((s) =>
          s.kind === 'box' ? s.from.z + cab.origin.z : Infinity,
        ),
      );
      expect(bottom).toBeCloseTo(deck.from.z + deck.size.z);
    }
    const placed = placedOmkParts(variant);
    expect(assemblyAnchor(placed, 'omk', 'shunterFrontRight')?.z).toBeCloseTo(
      0.685,
    );
  },
);
