import { describe, expect, it } from 'vitest';
import {
  rotateSmlSpokes,
  smlWheelPhase,
  SML_AXLES,
  SML_WHEEL_RADIUS,
} from '../../src/rendering/sml-wheel-phase';

describe('Sml-Radlauf', () => {
  it('leitet den Radlauf aus Strecke und Fahrzeugausrichtung ab', () => {
    expect(smlWheelPhase(0, 0.25, 1)).toBeCloseTo(-0.5);
    expect(smlWheelPhase(0, 0.25, -1)).toBeCloseTo(0.5);
    expect(smlWheelPhase(0.7, 0, 1)).toBe(0.7);
    expect(smlWheelPhase(0.7, -4, 1)).toBe(0.7);
    expect(smlWheelPhase(0, 2 * Math.PI * SML_WHEEL_RADIUS, 1)).toBeCloseTo(0);
  });

  it.each([0, Math.PI / 2, Math.PI, -Math.PI / 3])(
    'dreht um feste Achsen und erhält Spur und Radius bei %s',
    (phase) => {
      const base = new Float32Array(
        SML_AXLES.flatMap((x) =>
          [-0.75, 0.75].flatMap((y) => [x + 0.4, y, 0.5]),
        ),
      );
      const target = new Float32Array(base.length);
      const original = base.slice();
      rotateSmlSpokes(base, target, phase);
      for (let i = 0; i < base.length; i += 3) {
        const axle = base[i] < 0 ? SML_AXLES[0] : SML_AXLES[1];
        expect(target[i + 1]).toBe(base[i + 1]);
        expect(target[i] - axle).toBeCloseTo(0.4 * Math.cos(phase), 5);
        expect(target[i + 2] - 0.5).toBeCloseTo(0.4 * Math.sin(phase), 5);
        expect(Math.hypot(target[i] - axle, target[i + 2] - 0.5)).toBeCloseTo(
          0.4,
          5,
        );
      }
      expect(base).toEqual(original);
    },
  );

  it('verwendet denselben Zielpuffer ohne aufaddierte Drehfehler', () => {
    const base = new Float32Array([3.65, 0.75, 0.5]);
    const target = new Float32Array(3),
      buffer = target.buffer;
    for (let i = 0; i < 1000; i++) rotateSmlSpokes(base, target, i / 10);
    rotateSmlSpokes(base, target, 0);
    expect(target.buffer).toBe(buffer);
    expect(target).toEqual(base);
  });
});
