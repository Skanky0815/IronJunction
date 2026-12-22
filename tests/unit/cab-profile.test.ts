import { cabLayouts, cabModels } from '../../src/rendering/cab-layout';
import { locomotiveClasses } from '../../src/simulation/locomotive-classes';
import {
  brakeSetting,
  tickBrakes,
  validBrakes,
} from '../../src/simulation/cab-brakes';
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
  pipeBar: 3.5,
  trainBar: 3.8,
  directBar: 0,
  boilerBar: 14,
  drainsOpen: false,
};

it('uses the same definition in the fleet, simulation and cab renderer', () => {
  const available = locomotiveClasses.filter((c) => c.cab);
  expect(available.map((c) => c.key).sort()).toEqual(
    Object.keys(cabModels).sort(),
  );
  for (const entry of available) {
    const profile = entry.cab!;
    expect(profile).toMatchObject({
      id: entry.key,
      label: entry.short,
      model: entry.model,
      maxSpeed: entry.maxSpeed,
    });
    expect(cabProfile({ kind: 'locomotive', model: entry.model })).toBe(
      profile,
    );
    expect(cabModels[profile.id].id).toBe(entry.key);
    expect(cabModels[profile.id].layout).toBe(cabLayouts[profile.id]);
    expect(profile.gauges.speedKmh).toBeGreaterThanOrEqual(entry.maxSpeed);
  }
});

it('takes all pressure limits, timings and release behavior from equipment', () => {
  const brakes = {
    ...t3Profile.brakes,
    pipeBar: 6,
    serviceDropBar: 2,
    cylinderBar: 4,
    pipe: { applySeconds: 2, releaseSeconds: 4 },
    train: { applySeconds: 4, releaseSeconds: 8 },
    direct: { applySeconds: 1, releaseSeconds: 2 },
  };
  const b = { ...cab, pipeBar: 6, trainBar: 0, brake: 100, locoBrake: 100 };
  expect(validBrakes(b, brakes)).toBe(true);
  expect(validBrakes(b, t3Profile.brakes)).toBe(false);
  for (let i = 0; i < 10; i++) tickBrakes(b, brakes, 0.05);
  expect(b.pipeBar).toBeCloseTo(5.5);
  expect(b.trainBar).toBeCloseTo(0.5);
  expect(b.directBar).toBeCloseTo(2);
  for (let i = 0; i < 70; i++) tickBrakes(b, brakes, 0.05);
  expect(b).toMatchObject({ pipeBar: 4, trainBar: 4, directBar: 4 });
  b.brake = b.locoBrake = 0;
  for (let i = 0; i < 20; i++) tickBrakes(b, brakes, 0.05);
  expect(b.pipeBar).toBeCloseTo(4.5);
  expect(b.trainBar).toBeCloseTo(3.5);
  expect(b.directBar).toBeCloseTo(2);
  expect(brakeSetting(brakes, 80, 40)).toBe(40);
  expect(brakeSetting({ ...brakes, release: 'single' }, 80, 40)).toBe(0);
});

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
    brakes: { ...t3Profile.brakes, cylinderBar: 4.5 },
  };
  expect(validSteam(profile, cab)).toBe(true);
  expect(validSteam(t3Profile, cab)).toBe(false);
  expect(validSteam(profile, { ...cab, boilerBar: 12.5 })).toBe(true);
  expect(validSteam(profile, { ...cab, boilerBar: 12.49 })).toBe(false);
  expect(cylinderBar(cab)).toBe(3.8);
  expect(cylinderBar({ ...cab, directBar: 4.5 })).toBe(4.5);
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
