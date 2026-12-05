import {
  G81_COAL_INLET,
  G81_TENDER_CENTER,
} from '../../src/shared/g81-geometry';
import { describe, it, expect } from 'vitest';
import { coalTimeline } from '../../src/rendering/coal-bunker-state';
import { coalBunkerParts } from '../../src/rendering/coal-bunker-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
const target = { x: 0, y: 4.2, z: 2.65 };

describe('coaling prototype geometry', () => {
  it('paints the floor before every coal surface so it cannot cut teeth into the heap', () => {
    for (const fill of [0.2, 0.5, 1]) {
      const parts = coalBunkerParts(coalTimeline(null, target, fill), fill);
      for (const angle of [0, Math.PI / 4, Math.PI]) {
        const faces = assemblyFaces(
          parts.map((p) => ({ ...p, angle: p.angle + angle })),
        );
        const lastFloor = faces.findLastIndex((face) => face.underlay);
        const firstCoal = faces.findIndex((face) => face.material === 'coal');
        expect(lastFloor).toBeGreaterThanOrEqual(0);
        expect(firstCoal).toBeGreaterThan(lastFloor);
      }
    }
  });
  it('keeps hoist, bucket and outlet attached through a complete cycle', () => {
    let previous = coalTimeline(0, target, 1);
    for (let t = 0; t <= 30; t += 0.05) {
      const frame = coalTimeline(t, target, 1),
        parts = coalBunkerParts(frame, 1);
      const hook = parts.find((p) => p.id === 'hunt')!;
      expect(hook.position.z).toBeCloseTo(frame.bucketZ, 8);
      expect(frame.bucketZ).toBeGreaterThanOrEqual(2.46 - 1e-8);
      expect(frame.bucketZ).toBeLessThanOrEqual(4.6 + 1e-8);
      expect(Math.abs(frame.bucketZ - previous.bucketZ)).toBeLessThan(0.12);
      expect(Math.abs(frame.angle - previous.angle)).toBeLessThan(0.12);
      if (frame.pouring) {
        const outlet = assemblyAnchor(parts, 'hunt', 'outlet')!;
        expect(
          Math.hypot(outlet.x - target.x, outlet.y - target.y),
        ).toBeLessThan(0.35);
        expect(outlet.z).toBeGreaterThan(target.z);
      }
      previous = frame;
    }
    expect(coalTimeline(30, target, 1).angle).toBeCloseTo(
      coalTimeline(null, target, 1).angle,
      8,
    );
  });
  it('does not pour for missing targets, empty stocks or targets beyond reach', () => {
    for (const anchor of [
      null,
      { x: 20, y: 0, z: 2.65 },
      { x: 0, y: 4.2, z: 8 },
    ])
      expect(coalTimeline(20, anchor, 1).pouring).toBe(false);
    expect(coalTimeline(20, target, 0)).toMatchObject({
      phase: 'empty',
      loaded: false,
      pouring: false,
    });
  });
  it('builds finite geometry for empty, partial and full bansen and tipped hunts', () => {
    for (const fill of [0, 0.5, 1])
      for (const time of [null, 5, 11, 17, 20, 23, 29]) {
        const parts = coalBunkerParts(coalTimeline(time, target, fill), fill);
        expect(new Set(parts.map((p) => p.id)).size).toBe(parts.length);
        for (const face of assemblyFaces(parts)) {
          expect(Number.isFinite(face.light)).toBe(true);
          expect(
            face.points.every((p) => [p.x, p.y, p.z].every(Number.isFinite)),
          ).toBe(true);
        }
      }
  });
  it('keeps coal anchors on the proper body or independently placed tender', () => {
    for (const model of [
      'Preußische T 3',
      'Preußische T 11',
      'Preußische G 8.1',
    ]) {
      const forward = coalFillingAnchors(model, { x: 10, y: 20, angle: 0 })[0];
      const reverse = coalFillingAnchors(model, {
        x: 10,
        y: 20,
        angle: Math.PI,
      })[0];
      expect(forward.position.x + reverse.position.x).toBeCloseTo(20, 8);
      expect(forward.position.y + reverse.position.y).toBeCloseTo(40, 8);
    }
    const anchor = coalFillingAnchors(
      'Preußische G 8.1',
      { x: 0, y: 0, angle: 0 },
      { tender: { x: 50, y: 60, angle: Math.PI / 2 } },
    )[0];
    expect(anchor.part).toBe('tender');
    expect(anchor.position.x).toBeCloseTo(50, 8);
    expect(anchor.position.y).toBeCloseTo(
      60 + G81_COAL_INLET.x - G81_TENDER_CENTER,
      8,
    );
    expect(coalFillingAnchors('unknown', { x: 0, y: 0, angle: 0 })).toEqual([]);
  });
});
