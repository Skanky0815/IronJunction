import { describe, expect, it } from 'vitest';
import { level as straight } from '../../src/test-levels/levels/e2e-personenzug-gerade';
import { level as curve } from '../../src/test-levels/levels/e2e-personenzug-bogen';
import {
  ARC_LENGTH,
  ARC_START,
  RADIUS,
} from '../../src/test-levels/kit-coaches';
import { vehiclePoses } from '../../src/simulation/track';
import { PASSENGER_COACHES } from '../../src/simulation/passenger';
import { PASSENGER_BAGGAGE } from '../../src/simulation/passenger-baggage';

const TRAIN = ['t11-01', PASSENGER_BAGGAGE, ...PASSENGER_COACHES];

describe('passenger train test levels', () => {
  it.each([straight, curve])(
    '$id carries the T 11, Pw3 and four coaches',
    (level) => {
      const s = level.build();
      expect(s.consists.map((c) => c.vehicleIds)).toEqual([TRAIN]);
      expect(s.vehicles['t11-01'].model).toBe('Preußische T 11');
      expect(s.vehicles['personenwagen-1'].facing).toBe(1);
      expect(s.vehicles['personenwagen-2'].facing).toBe(-1);
      expect(s.vehicles['personenwagen-3'].facing).toBe(1);
      expect(s.passenger).toBeUndefined();
    },
  );

  it('keeps the whole train inside the 127 m curve', () => {
    const s = curve.build();
    expect(s.network.edges.bogen.geometry.minRadius).toBeCloseTo(RADIUS, 0);
    for (const pose of vehiclePoses(s)) {
      const half = s.vehicles[pose.id].length / 2;
      expect(pose.distance - half).toBeGreaterThan(ARC_START);
      expect(pose.distance + half).toBeLessThan(ARC_START + ARC_LENGTH);
    }
    const angles = vehiclePoses(s).map((p) => p.angle);
    expect(new Set(angles.map((a) => a.toFixed(2))).size).toBe(angles.length);
  });
});
