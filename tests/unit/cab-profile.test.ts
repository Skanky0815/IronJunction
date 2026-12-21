import { expect, it } from 'vitest';
import {
  cabProfile,
  cylinderBar,
  t3Profile,
  type CabProfile,
} from '../../src/shared/cab-profile';
import type { Cab } from '../../src/shared/types';
import { validSteam } from '../../src/simulation/cab-motion';
import { cabPosition, cabProjector } from '../../src/rendering/cab-projection';
import { pickCab } from '../../src/rendering/cab-picking';
import type { CabLayout } from '../../src/rendering/cab-layout';

const cab: Cab = {
  locomotiveId: 'test',
  direction: 0,
  throttle: 0,
  brake: 40,
  locoBrake: 50,
  boilerBar: 14,
  drainsOpen: false,
};

it('requires a registered locomotive model for takeover', () => {
  expect(cabProfile({ kind: 'locomotive', model: t3Profile.model })).toBe(
    t3Profile,
  );
  expect(cabProfile({ kind: 'wagon', model: t3Profile.model })).toBeUndefined();
  expect(cabProfile({ kind: 'locomotive', model: 'unknown' })).toBeUndefined();
  expect(cabProfile(undefined)).toBeUndefined();
});

it('uses profile-specific limits for steam and cylinder readings', () => {
  const profile: CabProfile = {
    ...t3Profile,
    boilerBar: 14,
    pressureDropBar: 1,
    brakeBar: 4.5,
  };
  expect(validSteam(profile, cab)).toBe(true);
  expect(validSteam(t3Profile, cab)).toBe(false);
  expect(validSteam(profile, { ...cab, boilerBar: 12.5 })).toBe(true);
  expect(validSteam(profile, { ...cab, boilerBar: 12.49 })).toBe(false);
  expect(cylinderBar(profile, cab)).toBeCloseTo(2.25);
  expect(cylinderBar(t3Profile, cab)).toBeCloseTo(1.9);
});

it('projects and picks controls relative to a different cab origin and seat', () => {
  const eye = { offset: -3, y: 0.1, z: 2.1, yaw: 0, pitch: 0 };
  const layout: CabLayout = {
    center: 2,
    eyes: { panel: eye, window: eye, rear: eye, side: eye, firebox: eye },
    controls: (project) => ({
      targets: [
        {
          kind: 'throttle',
          radius: 8,
          path: [project(-4, 0.1, 2.1), project(-4, 0.1, 2)],
        },
      ],
    }),
  };
  const size = { width: 800, height: 500 },
    look = cabPosition(layout, 0);
  const project = cabProjector(layout, look, size);
  const p = project(-4, 0.1, 2.1);
  expect(p.x).toBeCloseTo(400);
  expect(p.y).toBeCloseTo(250);
  expect(pickCab(layout, look, size, cab, { x: 400, y: 251 })?.kind).toBe(
    'throttle',
  );
  expect(pickCab(layout, look, size, cab, { x: 430, y: 251 })).toBeUndefined();
});
