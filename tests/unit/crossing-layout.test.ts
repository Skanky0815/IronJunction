import { describe, expect, it } from 'vitest';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import {
  crossingMovingPart,
  placedCrossingParts,
  placedCrossingMovingParts,
} from '../../src/rendering/crossing-study-model';

describe('Schrankenanschlüsse und Renderaufteilung', () => {
  it.each([5, 12])(
    'verbindet die Winde direkt mit dem Gleiskanal bei %s m Straße',
    (width) => {
      for (const angle of [0, Math.PI / 2, Math.PI]) {
        const parts = placedCrossingParts(
          'complete',
          0,
          angle,
          undefined,
          width,
        );
        const outlet = assemblyAnchor(parts, 'winch:winch', 'wireOutlet')!;
        const inlet = assemblyAnchor(parts, 'underpass:track', 'inlet')!;
        expect(outlet.x).toBeCloseTo(inlet.x, 10);
        expect(outlet.y).toBeCloseTo(inlet.y, 10);
        const road = parts.filter((p) => p.id.startsWith('underpass:road:'));
        expect(road.length).toBeGreaterThan(0);
        const local = placedCrossingParts('complete', 0, 0, undefined, width);
        const points = assemblyFaces(
          local.filter((p) => p.id.startsWith('underpass:road:')),
        ).flatMap((f) => f.points);
        expect(points.every((p) => Math.abs(p.x) > width / 2)).toBe(true);
      }
    },
  );

  it('hält Fundamente und Windengehäuse aus den Animationsupdates heraus', () => {
    const attendant = { visible: true, working: true, crank: 1.2 };
    const full = placedCrossingParts('complete', 0.4, 0, attendant, 12);
    const animated = placedCrossingMovingParts(0.4, 0, attendant, 12);
    expect(animated).toEqual(full.filter(crossingMovingPart));
    expect(animated.some((p) => p.id.endsWith('winch:base'))).toBe(false);
    expect(full.some((p) => p.id.endsWith('winch:base'))).toBe(true);
  });
});
