import { t161Profile } from '../shared/cab-profile';
import { point as p } from './modular/assembly';
import { controlsFor, type TankControls } from './tank-cab-layout';
import type { CabLayout } from './cab-layout';

const travel = 3 * Math.PI;
export const parts: TankControls = {
  wheel: { x: -2.998, y: 0.555, z: 2.315, r: 0.191 },
  travel,
  wheelAngle: (value) => -0.42 - (value * travel) / t161Profile.cutoff,
  regulator: p(-2.87, -0.076, 2.964),
  drains: p(-2.895, -0.481, 1.76),
  trainValve: p(-2.812, 1.045, 2.86),
  locoValve: p(-2.923, 1.055, 2.503),
  valveAngle: (v) => 0.32 + v * 0.0084,
  regulatorPath: [p(), p(0, 0.294), p(-0.044, 0.421), p(-0.193, 0.421)],
  drainPath: [p(), p(0, 0, 0.444), p(-0.118, 0, 0.444)],
  brakePath: [p(), p(-0.11, 0, 0.01), p(-0.156, 0, 0.044), p(-0.321, 0, 0.044)],
};

export const t161Layout: CabLayout = {
  center: 0,
  eyes: {
    panel: {
      offset: -4.084,
      y: 0.23,
      z: 2.978,
      yaw: -0.091,
      pitch: 0.264,
      fov: 1.45,
    },
    side: { offset: -3.79, y: 1.76, z: 3.26, yaw: 0, pitch: 0.18 },
    window: { offset: -2.614, y: 1.07, z: 3.29, yaw: 0, pitch: 0.074 },
    rear: {
      offset: -3.714,
      y: 1.045,
      z: 3.34,
      yaw: Math.PI - 0.022,
      pitch: 0.105,
    },
    firebox: { offset: -3.97, y: -0.659, z: 2.216, yaw: 0.46, pitch: 0.112 },
  },
  controls: controlsFor(parts),
};
