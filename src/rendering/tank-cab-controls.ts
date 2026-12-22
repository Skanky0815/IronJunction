import {
  cylinderBar,
  type CabReadings,
  type CabProfile,
} from '../shared/cab-profile';
import { drainAngle, regulatorAngle, handle } from './cab-levers';
import type { TankControls } from './tank-cab-layout';
import { point as p, type Vec3 } from './modular/assembly';
import { tube } from './platform-primitives';
import { axle, ebony, nickel, red, ring, type Shapes } from './cab-hardware';
import { needle, needleAngle, type Scale } from './cab-gauges';
import type { createLettering } from './lettering/lettering';
import type { CabPivot } from './cab-model';
export const brass = 0xd6ac60,
  copper = 0xac6842,
  blue = 0x235380;
export function shift(shapes: Shapes, offset: number): Shapes {
  const move = (v: Vec3) => p(v.x + offset, v.y, v.z);
  return shapes.map((s) => {
    if (s.kind === 'surface') return { ...s, points: s.points.map(move) };
    if (s.kind === 'tube') return { ...s, from: move(s.from), to: move(s.to) };
    return { ...s, from: move(s.from) };
  });
}
export function spokes(
  x: number,
  y: number,
  z: number,
  r: number,
  color: number,
  n = 5,
) {
  const at = (i: number, d: number) =>
    p(
      x,
      y + d * Math.cos((2 * Math.PI * i) / n),
      z + d * Math.sin((2 * Math.PI * i) / n),
    );
  return [
    axle(x + 0.025, y, z, r * 0.23, 0.051, color),
    ...Array.from({ length: n }, (_, i) =>
      tube(at(i, 0), at(i, r), r * 0.062, color),
    ),
    ...ring(x, y, z, r * 1.07, r * 0.14, color),
    axle(x - 0.025, y, z, r * 0.119, 0.012, nickel),
  ];
}
function steering(wheel: TankControls['wheel'], color: number) {
  const { x, y, z, r } = wheel;
  const at = (i: number) =>
    p(
      x,
      y + r * Math.cos((i * Math.PI) / 16),
      z + r * Math.sin((i * Math.PI) / 16),
    );
  return [
    ...spokes(x, y, z, r, color),
    ...Array.from({ length: 32 }, (_, i) =>
      tube(at(i), at(i + 1), 0.015, color),
    ),
    axle(x, y + r, z, 0.019, 0.143, ebony),
    axle(x - 0.123, y + r, z, 0.022, 0.021, brass),
    axle(x - 0.034, y, z, 0.023, 0.014, ebony),
  ];
}
function pivot(
  id: string,
  { x, y, z }: Vec3,
  shapes: Shapes,
  front = true,
): CabPivot {
  return {
    id,
    front,
    axis: front ? y : x,
    horizontal: front ? undefined : y,
    z,
    shapes,
  };
}

type Panel = {
  scales: Scale[];
  profile: CabProfile;
  offset: number;
  parts: TankControls;
  rim?: number;
  valve?: number;
};
export function tankPivots({
  scales,
  offset,
  parts,
  rim = brass,
  valve = blue,
}: Panel) {
  return [
    ...scales.map((s) =>
      pivot(s.label, p(0, s.y, s.z), shift(needle(s), offset)),
    ),
    ...levers(parts, rim, valve),
  ];
}
function levers(parts: TankControls, rim: number, valve: number) {
  const { wheel, regulator, regulatorPath, trainValve, locoValve } = parts;
  const { brakePath, drains, drainPath } = parts;
  return [
    pivot('cutoff', wheel, steering(wheel, rim)),
    pivot(
      'regulator',
      regulator,
      handle(regulator, regulatorPath, 0x966347, brass),
    ),
    pivot('drains', drains, handle(drains, drainPath, red, red)),
    pivot(
      'train-brake',
      trainValve,
      handle(trainValve, brakePath, valve, brass),
      false,
    ),
    pivot(
      'loco-brake',
      locoValve,
      handle(locoValve, brakePath, valve, brass),
      false,
    ),
  ];
}
export function tankAngles(
  v: CabReadings,
  { scales, profile, parts: { wheelAngle, valveAngle } }: Panel,
) {
  const values = [
    v.boilerBar,
    v.speed * 3.6,
    5 - (1.5 * v.brake) / 100,
    cylinderBar(profile, v),
  ];
  return [
    ...values.map((value, i) => needleAngle(value / scales[i].max)),
    wheelAngle(v.direction),
    regulatorAngle(v.throttle),
    drainAngle(v.drainsOpen),
    valveAngle(v.brake),
    valveAngle(v.locoBrake),
  ];
}
export function valveLabels(
  letters: ReturnType<typeof createLettering>,
  { trainValve, locoValve }: TankControls,
) {
  for (const [v, text] of [
    [trainValve, 'ZUG'],
    [locoValve, 'LOK'],
  ] as const)
    letters.add(
      { text, size: 32, anchor: [0.5, 0.5], fill: 0xffe6bc, font: 'bold' },
      {
        anchor: p(v.x - 0.09, v.y, v.z - 0.106),
        along: Math.PI / 2,
        kx: 0.00085,
        kz: 0.00085,
        bias: 0,
      },
    );
}
