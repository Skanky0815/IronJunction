import { controlsFor } from './tank-cab-layout';
export { regulatorAngle, drainAngle } from './cab-levers';
import type { CabLayout } from './cab-layout';
import { T11 } from './t11-spec';
import { t11Profile } from '../shared/cab-profile';
import { point as p } from './modular/assembly';

export const wheel = { x: -2.68, y: 0.5, z: 2.27, r: 0.178 };
export const travel = 2.6 * Math.PI;
export const wheelAngle = (value: number) =>
  -0.7 - (value * travel) / t11Profile.cutoff;
export const regulator = p(-2.45, -0.19, 2.92);
export const drains = p(-2.45, -0.408, 1.685);
export const trainValve = p(-2.47, 0.974, 2.8);
export const locoValve = p(-2.57, 0.988, 2.44);
export const valveAngle = (value: number) => 0.37 + value * 0.0078;
export const regulatorPath = [
  p(),
  p(0, 0.35),
  p(-0.05, 0.405),
  p(-0.225, 0.405),
];
export const drainPath = [p(), p(0, 0, 0.456), p(-0.105, 0, 0.456)];
export const brakePath = [
  p(),
  p(-0.115, 0, 0.014),
  p(-0.148, 0, 0.043),
  p(-0.306, 0, 0.043),
];
export const t11Controls = {
  wheel,
  travel,
  wheelAngle,
  valveAngle,
  regulator,
  drains,
  trainValve,
  locoValve,
  brakePath,
  regulatorPath,
  drainPath,
};
export const t11Layout: CabLayout = {
  center: 0,
  eyes: {
    panel: {
      offset: T11.cabRear + 0.229,
      y: 0.33,
      z: 2.946,
      yaw: -0.136,
      pitch: 0.293,
      fov: 1.324,
    },
    side: {
      offset: (T11.doorRear + T11.doorFront) / 2,
      y: 1.67,
      z: 3.14,
      yaw: 0,
      pitch: 0.19,
    },
    window: {
      offset: T11.cabFront - 0.53,
      y: 0.86,
      z: 3.2,
      yaw: 0,
      pitch: 0.08,
    },
    rear: {
      offset: T11.cabFront - 0.8,
      y: 0.83,
      z: 3.17,
      yaw: Math.PI + 0.08,
      pitch: 0.12,
    },
    firebox: {
      offset: T11.cabRear + 0.54,
      y: -0.74,
      z: 2.08,
      yaw: 0.485,
      pitch: -0.017,
    },
  },
  controls: controlsFor(t11Controls),
};
