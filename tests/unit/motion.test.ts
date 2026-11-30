import { describe, it, expect } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  accelerationLimit,
  brakingDistance,
  integrateMotion,
  SERVICE_BRAKE,
} from '../../src/simulation/motion';
describe('kontinuierliche Rangier-Fahrdynamik', () => {
  it('beschleunigt schwere Verbände langsamer und berechnet den Bremsweg in Metern', () => {
    const s = createWorld(),
      c = s.consists[0];
    const single = accelerationLimit(s, c);
    c.vehicleIds = Object.keys(s.vehicles);
    expect(accelerationLimit(s, c)).toBeGreaterThan(0);
    expect(accelerationLimit(s, c)).toBeLessThan(single);
    expect(brakingDistance(5)).toBeCloseTo(25 / (2 * SERVICE_BRAKE));
    expect(brakingDistance(0)).toBe(0);
  });
  it.each([0.001, 0.05, 1, 7, 30, 500])(
    'hält bei %s m ohne Überschießen und mit begrenzter Beschleunigung/Bremsung',
    (distance) => {
      let position = 0,
        speed = 0,
        braked = false;
      for (
        let i = 0;
        i < 10000 && (position < distance - 1e-8 || speed > 1e-8);
        i++
      ) {
        const motion = integrateMotion(
          speed,
          distance - position,
          5,
          0.6,
          0.05,
        );
        expect(motion.speed - speed).toBeLessThanOrEqual(0.6 * 0.05 + 1e-8);
        expect(speed - motion.speed).toBeLessThanOrEqual(
          SERVICE_BRAKE * 0.05 + 1e-8,
        );
        expect(motion.distance).toBeGreaterThanOrEqual(0);
        expect(motion.speed).toBeLessThanOrEqual(5);
        if (motion.acceleration < 0) braked = true;
        position += motion.distance;
        speed = motion.speed;
        expect(position).toBeLessThanOrEqual(distance + 1e-8);
        expect(brakingDistance(speed)).toBeLessThanOrEqual(
          distance - position + 1e-7,
        );
      }
      expect(position).toBeCloseTo(distance, 7);
      expect(speed).toBe(0);
      expect(braked).toBe(true);
    },
  );
});

import { advanceAngle } from '../../src/rendering/animation';
it('animiert Formsignalstellungen zeitbasiert und ohne Winkelsprung', () => {
  let angle = 0;
  angle = advanceAngle(angle, -Math.PI / 4, 0.016);
  expect(angle).toBeLessThan(0);
  expect(angle).toBeGreaterThan(-Math.PI / 4);
  for (let i = 0; i < 100; i++)
    angle = advanceAngle(angle, -Math.PI / 4, 0.016);
  expect(angle).toBe(-Math.PI / 4);
  expect(advanceAngle(angle, 0, 0)).toBe(angle);
});
