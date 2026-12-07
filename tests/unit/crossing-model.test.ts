import { describe, expect, it } from 'vitest';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { placedCrossingParts } from '../../src/rendering/crossing-study-model';
import {
  CROSSING_SURFACE_LEVEL,
  CROSSING_HALF_SPAN,
  CROSSING_RAMP_RUN,
  crossingRampHeight,
} from '../../src/rendering/road-crossing-ramps';
import { crossingLabMotion } from '../../src/review/asset-lab-crossing-motion';

describe('Schrankenbaukasten', () => {
  it.each([0, Math.PI / 3, Math.PI])(
    'verbindet Hand und Windengriff auch bei Drehung %s',
    (angle) => {
      for (const crank of [0, Math.PI / 2, Math.PI]) {
        const parts = placedCrossingParts('complete', 0.5, angle, {
          visible: true,
          working: true,
          crank,
        });
        const hand = assemblyAnchor(
          parts,
          'winch:attendant:personnel:driver',
          'leftHand',
        )!;
        const grip = assemblyAnchor(parts, 'winch:winch', 'crank')!;
        expect(
          Math.hypot(hand.x - grip.x, hand.y - grip.y, hand.z - grip.z),
        ).toBeLessThan(1e-10);
      }
    },
  );

  it.each([5, 12])(
    'hält den Drehpunkt fest und passt die Baumlänge an %s m Straßenbreite an',
    (width) => {
      const closed = placedCrossingParts('complete', 0, 0, undefined, width);
      const open = placedCrossingParts('complete', 1, 0, undefined, width);
      const pivot = assemblyAnchor(closed, 'west:barrier:boom', 'pivot')!;
      const tip = assemblyAnchor(closed, 'west:barrier:boom', 'tip')!;
      expect(assemblyAnchor(open, 'west:barrier:boom', 'pivot')).toEqual(pivot);
      expect(tip.x - pivot.x).toBeCloseTo(width + 0.8);
    },
  );

  it('führt die Rampen stetig auf Bohlenhöhe und mit Seitenböschung ins Gelände', () => {
    for (const side of [-1, 1]) {
      expect(
        crossingRampHeight({ x: 0, y: side * CROSSING_HALF_SPAN }, 12),
      ).toBe(CROSSING_SURFACE_LEVEL);
      expect(
        crossingRampHeight(
          { x: 0, y: side * (CROSSING_HALF_SPAN + CROSSING_RAMP_RUN) },
          12,
        ),
      ).toBe(0);
      expect(
        crossingRampHeight({ x: 8.4, y: side * CROSSING_HALF_SPAN }, 12),
      ).toBe(0);
    }
  });

  it('hält auch mit Wärter das Geometriebudget einer kleinen Anlage ein', () => {
    const parts = placedCrossingParts(
      'complete',
      0.5,
      0,
      { visible: true, working: true, crank: 0 },
      12,
    );
    expect(
      assemblyFaces(parts).reduce((sum, f) => sum + f.points.length, 0),
    ).toBeLessThan(12000);
  });

  it('zeigt im Lab bei Belegung geschlossene Schranken und den Wärter', () => {
    expect(
      crossingLabMotion({
        value: 'occupied',
        elapsed: 6,
        swingDirection: 'auto',
      }),
    ).toMatchObject({ open: 0, attendant: { visible: true, working: false } });
    expect(
      crossingLabMotion({
        value: 'opening',
        elapsed: 6,
        swingDirection: 'auto',
      }).open,
    ).toBeCloseTo(0.5);
  });
});
