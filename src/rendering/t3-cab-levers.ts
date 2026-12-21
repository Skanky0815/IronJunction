import { handle, regulatorAngle, drainAngle } from './cab-levers';
export { regulatorAngle, drainAngle } from './cab-levers';
import type { CabPivot as Pivot } from './cab-model';
import { t3Profile } from '../shared/cab-profile';
import { point as p } from './modular/assembly';
import { tube, box } from './platform-primitives';
import {
  red,
  wheel,
  trainValve,
  locoValve,
  nickel,
  iron,
  blackened,
  ebony,
  axle,
  drainMount,
  regulatorMount,
} from './t3-cab-fittings';
import {
  needle,
  scales,
  instrumentAngles,
  type Readings,
} from './t3-cab-instruments';

export const regulatorPath = [
  p(),
  p(0, 0.27),
  p(-0.048, 0.32),
  p(-0.208, 0.32),
];
export const drainPath = [p(), p(0, 0, 0.435), p(-0.104, 0, 0.435)];
function cutoff() {
  const { x, y, z, r } = wheel;
  const at = (a: number, d = r) =>
    p(x, y + d * Math.cos(a), z + d * Math.sin(a));
  return [
    ...Array.from({ length: 36 }, (_, i) =>
      tube(at((i * Math.PI) / 18), at(((i + 1) * Math.PI) / 18), 0.015, ebony),
    ),
    ...Array.from({ length: 4 }, (_, i) => {
      const a = (i * Math.PI) / 2 + 0.24;
      return [
        tube(at(a, 0.023), at(a, 0.172), 0.021, red),
        tube(at(a, 0.133), at(a, 0.174), 0.026, red),
      ];
    }).flat(),
    axle(x + 0.022, y, z, 0.066, 0.049, red),
    axle(x - 0.027, y, z, 0.032, 0.024, iron),
    axle(x - 0.051, y, z, 0.017, 0.007, nickel),
    axle(x - 0.012, at(0.24).y, at(0.24).z, 0.017, 0.042, nickel),
    axle(x - 0.054, at(0.24).y, at(0.24).z, 0.021, 0.118, red),
  ];
}
function brakeHandle({ x, y, z }: typeof trainValve) {
  return [
    box(x - 0.117, y - 0.015, z, 0.122, 0.03, 0.021, nickel),
    tube(
      p(x - 0.103, y, z + 0.01),
      p(x - 0.128, y, z + 0.045),
      0.013,
      blackened,
    ),
    tube(p(x - 0.126, y, z + 0.045), p(x - 0.249, y, z + 0.045), 0.018, red),
    tube(p(x - 0.249, y, z + 0.045), p(x - 0.255, y, z + 0.045), 0.018, nickel),
  ];
}
function brakePivot(id: string, valve: typeof trainValve): Pivot {
  return {
    id,
    front: false,
    horizontal: valve.y,
    axis: valve.x,
    z: valve.z,
    shapes: brakeHandle(valve),
  };
}
export function cabPivots(): Pivot[] {
  return [
    ...scales.map((scale) => ({
      id: scale.label,
      front: true,
      axis: scale.y,
      z: scale.z,
      shapes: needle(scale),
    })),
    {
      id: 'regulator',
      front: true,
      axis: regulatorMount.y,
      z: regulatorMount.z,
      shapes: handle(regulatorMount, regulatorPath, blackened, red),
    },
    { id: 'cutoff', front: true, axis: wheel.y, z: wheel.z, shapes: cutoff() },
    brakePivot('train-brake', trainValve),
    brakePivot('loco-brake', locoValve),
    {
      id: 'drains',
      front: true,
      axis: drainMount.y,
      z: drainMount.z,
      shapes: handle(drainMount, drainPath, red, red),
    },
  ];
}

export const wheelTravel = Math.PI * 2.6;
export const wheelAngle = (value: number) =>
  -Math.PI / 2 - (value * wheelTravel) / t3Profile.cutoff;
export const valveAngle = (value: number) => value * 0.007 + 0.48;
export function cabAngles(c: Readings) {
  return [
    ...instrumentAngles(c),
    regulatorAngle(c.throttle),
    wheelAngle(c.direction),
    valveAngle(c.brake),
    valveAngle(c.locoBrake),
    drainAngle(c.drainsOpen),
  ];
}
