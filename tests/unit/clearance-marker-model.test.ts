import { describe, expect, it } from 'vitest';
import {
  clearanceMarkerAssembly,
  clearanceMarkerParts,
  CLEARANCE_MARKER,
} from '../../src/rendering/clearance-marker-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { clearanceMarkerFront } from '../../src/rendering/clearance-marker-front';

describe('Rundes Grenzzeichen', () => {
  it.each([0, Math.PI / 2, Math.PI, -Math.PI / 4])(
    'hält Boden- und Kopfanker bei Drehung %s fest',
    (yaw) => {
      const parts = clearanceMarkerParts(yaw);
      expect(assemblyAnchor(parts, 'marker', 'ground')).toEqual({
        x: 0,
        y: 0,
        z: 0,
      });
      expect(assemblyAnchor(parts, 'marker', 'top')).toEqual({
        x: 0,
        y: 0,
        z: CLEARANCE_MARKER.height,
      });
    },
  );

  it('bleibt innerhalb der metrischen Abmessungen und hat einen gewölbten Kopf', () => {
    const shapes = clearanceMarkerAssembly().parts[0].shapes;
    const vertices = shapes.flatMap((s) =>
      s.kind === 'surface' ? s.points : [],
    );
    expect(Math.max(...vertices.map((p) => p.z))).toBeCloseTo(
      CLEARANCE_MARKER.height,
    );
    for (const p of vertices) {
      expect(Math.hypot(p.x, p.y)).toBeLessThanOrEqual(
        CLEARANCE_MARKER.baseRadius + 1e-8,
      );
      if (p.z > CLEARANCE_MARKER.bodyTop)
        expect(
          Math.hypot(p.x, p.y, p.z - CLEARANCE_MARKER.bodyTop),
        ).toBeCloseTo(CLEARANCE_MARKER.radius);
    }
    expect(
      clearanceMarkerFront().every((p) => p.points.every(Number.isFinite)),
    ).toBe(true);
    expect(new Set(shapes.map((s) => s.color)).size).toBe(3);
  });
});
