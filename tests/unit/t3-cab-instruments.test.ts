import { t3Layout } from '../../src/rendering/t3-cab-layout';
import { expect, it } from 'vitest';
import { cabAngles, cabPivots } from '../../src/rendering/t3-cab-levers';
import {
  instrumentAngles,
  needleAngle,
  type Readings,
} from '../../src/rendering/t3-cab-instruments';
import { cabProjection } from '../../src/rendering/cab-view';
import { point, transform } from '../../src/rendering/modular/assembly';

const idle: Readings = {
  speed: 0,
  pipeBar: 3.5,
  trainBar: 3.8,
  directBar: 0,
  boilerBar: 12,
  brake: 100,
  locoBrake: 0,
  throttle: 0,
  direction: 0,
  drainsOpen: false,
};

it('reads pressure and speed on the three physical dials', () => {
  const [steam, air, speed] = instrumentAngles({
    ...idle,
    brake: 1,
    locoBrake: 100,
    speed: 25 / 3.6,
  });
  expect(steam).toBeCloseTo(needleAngle(12 / 16));
  expect(air).toBeCloseTo(needleAngle(3.8 / 6));
  expect(speed).toBeCloseTo(0);
  expect(instrumentAngles({ ...idle, brake: 0, trainBar: 0 })[1]).toBe(
    needleAngle(0),
  );
});
it('moves only the corresponding controls and linked needles', () => {
  const pivots = cabPivots();
  const initial = cabAngles(idle);
  expect(initial).toHaveLength(pivots.length);
  const changes = (patch: Partial<Readings>) =>
    cabAngles({ ...idle, ...patch }).flatMap((a, i) =>
      a === initial[i] ? [] : [pivots[i].id],
    );
  expect(changes({ direction: -50 })).toEqual(['cutoff']);
  expect(changes({ throttle: 40 })).toEqual(['regulator']);
  expect(changes({ drainsOpen: true })).toEqual(['drains']);
  expect(changes({ brake: 1 })).toEqual(['train-brake']);
  expect(changes({ trainBar: 0 })).toEqual(['BREMSE']);
  expect(changes({ locoBrake: 1 })).toEqual(['loco-brake']);
});
it.each([
  {},
  { seat: 'window' as const },
  { seat: 'firebox' as const },
  { seat: 'rear' as const },
])('keeps the view %o fixed to the locomotive when turning', (seat) => {
  const look = { ...seat, side: 0, yaw: -0.32, pitch: 0.34 } as const;
  const projected = (angle: number) => {
    const pose = { x: 32, y: 78, angle };
    const m = cabProjection(t3Layout, pose, look, 1.6);
    const v = transform(point(-1.7, 0.18, 3), point(pose.x, pose.y), angle);
    return [0, 4, 8, 12].map(
      (i) => m[i] * v.x + m[i + 1] * v.y + m[i + 2] * v.z + m[i + 3],
    );
  };
  const initial = projected(0);
  for (const a of [Math.PI / 3, Math.PI])
    projected(a).forEach((value, i) =>
      expect(value).toBeCloseTo(initial[i], 8),
    );
});
