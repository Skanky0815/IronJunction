import { describe, expect, it } from 'vitest';
import { level as coach } from '../../src/test-levels/levels/e2e-personal-bogen-c3';
import { level as baggage } from '../../src/test-levels/levels/e2e-personal-bogen-pw3';
import {
  CURVE,
  CURVE_ARC,
  CURVE_RADIUS,
  CURVE_RUN,
} from '../../src/test-levels/kit-curves';
import { pushedShunter } from '../../src/rendering/personnel-rules';
import { vehiclePoses } from '../../src/simulation/track';

describe.each([
  { id: coach.id, level: coach, family: 'C3' },
  { id: baggage.id, level: baggage, family: 'Pw3' },
])('$id', ({ level, family }) => {
  const s = level.build();
  const train = s.consists[0];

  it('pushes the bought wagon ahead through the curve', () => {
    expect(s.paused).toBe(true);
    expect(s.network.edges[CURVE].geometry.minRadius).toBeCloseTo(
      CURVE_RADIUS,
      0,
    );
    expect(train.vehicleIds[0]).toBe('kauf-2');
    expect(s.vehicles['kauf-2'].number).toContain(family);
    expect(train.speed).toBeGreaterThan(0);
    expect(pushedShunter(s, train)?.vehicleId).toBe('kauf-2');
  });

  it('keeps the whole train inside the arc', () => {
    for (const pose of vehiclePoses(s)) {
      const half = s.vehicles[pose.id].length / 2;
      expect(pose.distance - half).toBeGreaterThan(CURVE_RUN);
      expect(pose.distance + half).toBeLessThan(CURVE_RUN + CURVE_ARC);
    }
  });
});
