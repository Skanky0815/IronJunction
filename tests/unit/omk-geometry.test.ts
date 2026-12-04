import { describe, expect, it } from 'vitest';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { placedOmkParts } from '../../src/rendering/omk-model';
import { omkSidePlanks, omkInnerMetal } from '../../src/rendering/omk-interior';
import { loadHeight } from '../../src/rendering/omk-load-bed';
import { OMK } from '../../src/rendering/omk-geometry';
import {
  omkFill,
  omkVehicleVariant,
} from '../../src/rendering/omk-vehicle-layout';
import { box } from '../../src/rendering/platform-primitives';
import { omkGameSetup } from '../../src/review/omk-game-setup';

for (const length of [8.8, 9.5])
  describe(`Omk ${length} m`, () => {
    it.each([0, Math.PI / 7, Math.PI])(
      'behält Pufferabstand und Achsstand bei %s',
      (angle) => {
        const parts = placedOmkParts('cab', angle, 0, 1, length);
        const front = assemblyAnchor(parts, 'omk', 'bufferFrontRight')!;
        const rear = assemblyAnchor(parts, 'omk', 'bufferRearRight')!;
        expect(Math.hypot(front.x - rear.x, front.y - rear.y)).toBeCloseTo(
          length,
          8,
        );
        const a = assemblyAnchor(parts, 'omk', 'wheel:-1:1')!;
        const b = assemblyAnchor(parts, 'omk', 'wheel:1:1')!;
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(4, 8);
        expect(a.z).toBe(0);
        expect(assemblyAnchor(parts, 'omk', 'shunterFrontLeft')?.z).toBe(0.8);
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
