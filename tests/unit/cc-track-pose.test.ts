import { describe, expect, it } from 'vitest';
import { ccGameSetup } from '../../src/review/cc-game-setup';
import { ccTrackPose } from '../../src/rendering/cc-track-pose';
import { isCcVehicle, ccVehicleVariant } from '../../src/rendering/cc-vehicle';
import { ccDimensions } from '../../src/rendering/cc-spec';

describe('Vierachsige Abteilwagen auf dem Gleispfad', () => {
  it.each([false, true])(
    'hält die Drehzapfen bei beiden Ausrichtungen maßhaltig, Bogen %s',
    (curve) => {
      const s = ccGameSetup(curve);
      const vehicles = Object.values(s.vehicles).filter(isCcVehicle);
      expect(vehicles).toHaveLength(curve ? 4 : 3);
      expect(new Set(vehicles.map((v) => v.facing))).toEqual(new Set([1, -1]));
      for (const v of vehicles) {
        const p = ccTrackPose(s, v),
          spec = ccDimensions(ccVehicleVariant(v));
        expect(
          Math.hypot(p.front.x - p.rear.x, p.front.y - p.rear.y),
        ).toBeCloseTo(spec.pivot * 2, 4);
        for (const [pivot, sign] of [
          [p.front, 1],
          [p.rear, -1],
        ] as const) {
          expect(p.x + Math.cos(p.angle) * spec.pivot * sign).toBeCloseTo(
            pivot.x,
            4,
          );
          expect(p.y + Math.sin(p.angle) * spec.pivot * sign).toBeCloseTo(
            pivot.y,
            4,
          );
        }
        if (curve)
          expect(
            Math.abs(Math.sin(p.front.angle - p.rear.angle)),
          ).toBeGreaterThan(0.001);
      }
    },
  );
});
