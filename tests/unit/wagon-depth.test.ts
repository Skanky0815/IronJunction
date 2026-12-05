import { expect, it } from 'vitest';
import { placedG10Parts } from '../../src/rendering/g10-model';
import { placedOmkParts } from '../../src/rendering/omk-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import {
  WAGON_ART_DEPTH,
  LEGACY_SLIM_DEPTH,
  wagonDepthY,
} from '../../src/rendering/wagon-depth-layout';

it('zeichnet Wagen in voller Breite und behält die schmale Vergleichsfassung', () => {
  expect(WAGON_ART_DEPTH).toBe(1);
  expect(wagonDepthY(1.3, WAGON_ART_DEPTH)).toBe(1.3);
  expect(wagonDepthY(1.3, LEGACY_SLIM_DEPTH)).toBeCloseTo(1.3 * 0.85, 10);
});

it('reduziert in der Vergleichsfassung nur äußere Aufbauten und lässt Radaufstand und Puffermitten unverändert', () => {
  const pairs = [
    [
      'g10',
      placedG10Parts('closed', 0, 1),
      placedG10Parts('closed', 0, LEGACY_SLIM_DEPTH),
    ],
    [
      'omk',
      placedOmkParts('cab', 0, 0, 1, 1),
      placedOmkParts('cab', 0, 0, 1, LEGACY_SLIM_DEPTH),
    ],
  ] as const;
  for (const [id, original, approved] of pairs) {
    for (const anchor of [
      'wheel:-1:1',
      'wheel:1:-1',
      'bufferFrontLeft',
      'bufferRearRight',
    ])
      expect(assemblyAnchor(approved, id, anchor)).toEqual(
        assemblyAnchor(original, id, anchor),
      );
    const oldTail = assemblyAnchor(original, id, 'tailFrontRight')!;
    const newTail = assemblyAnchor(approved, id, 'tailFrontRight')!;
    expect(newTail.x).toBe(oldTail.x);
    expect(newTail.z).toBe(oldTail.z);
    expect(newTail.y).toBeLessThan(oldTail.y);
    const wheels = approved.filter((p) => p.id.includes(':wheel:'));
    expect(wheels.map((p) => p.shapes)).toEqual(
      original.filter((p) => p.id.includes(':wheel:')).map((p) => p.shapes),
    );
  }
});
