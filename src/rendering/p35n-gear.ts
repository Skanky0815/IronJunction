import { P35N as g } from '../shared/p35n-geometry';
import type { S36Unit } from '../shared/s36-geometry';
import { box, tube } from './platform-primitives';
import { point as p, type Vec3 } from './modular/assembly';
import { s36Paint } from './s36-paint';
import {
  part,
  black,
  steel,
  sides,
  truck,
  motion,
  ends,
  turn,
  wheels,
  runningFrame,
  swivel,
  type Bogies,
} from './s36-gear';
import {
  T11_MOTION,
  t11CrankPin,
  t11Crosshead,
  t11ValveLink,
} from './t11-kinematics';
import { COUPLING_PIN_Z, COUPLING_PIVOT_INSET } from './screw-coupling-model';

const paint = s36Paint('green');
const drive = {
  ...T11_MOTION,
  axles: g.drive,
  radius: g.radius,
  pivotX: 3.88,
  pivotZ: 1.32,
  connectingLength: 3.35,
  eccentricLength: 2.18,
  combinationLength: 1.17,
  slideZ: 1.42,
  unionZ: 0.72,
  pistonZ: 0.9,
};
export const p35nCrew = {
  'crew:driver': p(-1.56, 0.94, 1.58),
  'crew:driver-rest': p(-1.56, 1.45, 2.77),
  'crew:fireman': p(-1.56, -0.94, 1.58),
};
export function p35nLamp(end: number, k: number) {
  return end < 0 ? p(-8.746, k * 0.815, 2.06) : p(8.464, k * 0.936, 1.609);
}
function pivot(x: number) {
  return x < g.tenderCenter
    ? g.rear
    : x < g.joint
      ? g.front
      : x > 5
        ? g.leading
        : x;
}
function radius(x: number) {
  return x < g.joint ? 0.503 : x > 5 ? 0.425 : g.radius;
}
type Profile = {
  g: Omit<typeof g, 'front' | 'rear' | 'leading' | 'entryHinge'>;
  drive: typeof drive;
  pivot: (x: number) => number;
  radius: (x: number) => number;
  lamp: typeof p35nLamp;
  pivots: number[];
};
function sideAnchors(
  { g, drive, radius, pivot }: Profile,
  a: Record<string, Vec3>,
  s: number,
  phase: number,
  bogies: Bogies,
) {
  const step = s > 0 ? g.frontStep : g.rearStep;
  a['shunter:' + s] = { ...step, y: s * step.y };
  a['coupling:' + s] = p(
    s * (g.half - COUPLING_PIVOT_INSET),
    0,
    COUPLING_PIN_Z,
  );
  a['couplingTrigger:' + s] = p(s * g.half, 0, COUPLING_PIN_Z);
  for (const k of sides) {
    a['buffer:' + s + ':' + k] = p(s * g.half, k * 0.875, 1.04);
    a['step:' + s + ':' + k] = { ...step, y: k * step.y };
  }
  g.axles.forEach((x, i) => {
    a['axle:' + i] = swivel(p(x, 0, radius(x)), pivot(x), bogies);
    a['wheel:' + i + ':' + s] = swivel(p(x, s * 0.7175, 0), pivot(x), bogies);
  });
  g.drive.forEach(
    (x, i) => (a['pin:' + i + ':' + s] = t11CrankPin(x, s, phase, drive)),
  );
  a['cross:' + s] = t11Crosshead(s, phase, drive);
  for (const [key, q] of Object.entries(t11ValveLink(s, phase, drive)))
    a[key + ':' + s] = q;
}
function fittings({ g, lamp }: Profile, a: Record<string, Vec3>, s: number) {
  a['water:' + s] = g.water(s);
  a['hatch:water:' + s] = g.waterHinge(s);
  a['steam:' + s] = { ...g.cylinder, y: s * g.cylinder.y };
  for (const k of sides) {
    const q = lamp(s, k),
      id = s + ':' + k;
    a['lamp:' + id] = q;
    a['light:' + id] = { ...q, x: q.x + 0.14 * s };
    a['tail:' + id] = q;
  }
}
export const passengerGear = {
  g,
  drive,
  pivot,
  radius,
  lamp: p35nLamp,
  pivots: [g.leading, g.rear, g.front],
};
export const p35nAnchors = (phase: number, chassis: boolean, m: Bogies) =>
  tenderAnchors(passengerGear, phase, chassis, m);
export function tenderAnchors(
  profile: Profile,
  phase: number,
  chassis: boolean,
  m: Bogies,
) {
  const { g, pivots } = profile;
  const a: Record<string, Vec3> = {
    'motion:drive-axle': p(profile.drive.axles[1], 0, g.radius),
    'drawbar:engine': p(g.joint, 0, 1.1),
    'drawbar:tender': p(g.tenderFront, 0, 1.1),
  };
  if (!chassis)
    Object.assign(a, p35nCrew, {
      chimney: g.chimney,
      sand: g.sand,
      coal: g.coal,
      'hatch:sand': g.sandHinge,
      'hinge:smokebox': g.doorHinge,
      'steam:valve': g.valve,
    });
  for (const x of pivots) a['bogie:' + x] = swivel(p(x, 0, 1.05), x, m);
  for (const s of sides) {
    sideAnchors(profile, a, s, phase, m);
    if (!chassis) fittings(profile, a, s);
  }
  return a;
}
function cylinders(s: number) {
  const y = s * 1.14,
    c = g.cylinder.x;
  return part('cylinder:' + s, [
    tube(p(c - 0.48, y, 0.9), p(c + 0.48, y, 0.9), 0.385, paint.body),
    box(c - 0.47, y - 0.36, 0.91, 0.94, 0.72, 0.58, paint.body),
    tube(p(c - 0.48, y, 1.42), p(c + 0.48, y, 1.42), 0.186, paint.body),
    ...sides.flatMap((k) => [
      tube(p(c + k * 0.46, y, 0.9), p(c + k * 0.53, y, 0.9), 0.39, black),
      tube(p(c + k * 0.46, y, 1.42), p(c + k * 0.54, y, 1.42), 0.19, black),
    ]),
    tube(p(7.085, y, 0.9), p(7.14, y, 0.9), 0.31, steel),
    tube(p(7.14, y, 0.9), p(7.49, y, 0.9), 0.098, black),
    tube(p(6.88, s * 0.285, 1.55), p(7.28, s * 0.285, 1.55), 0.253, black),
    tube(p(7.28, s * 0.285, 1.55), p(7.32, s * 0.285, 1.55), 0.21, steel),
    ...[0.665, 1.08].map((z) =>
      box(4.49, y - 0.08, z, 1.62, 0.16, 0.065, steel),
    ),
    tube(p(4.08, y, 1.68), p(4.59, y, 1.1), 0.048, black),
  ]);
}
function frame(s: number) {
  const y = s * 0.59;
  return part('frame:' + s, [
    box(-2.44, y - 0.06, 1.04, 11.04, 0.12, 0.34, paint.frameShadow),
    box(-2.44, y - 0.06, 0.69, 11.04, 0.12, 0.14, paint.frame),
    ...g.drive.flatMap((x) => [
      box(x - 0.14, y - 0.075, 0.71, 0.28, 0.15, 0.61, paint.frame),
      box(x - 0.44, s * 0.87 - 0.06, 1.655, 0.88, 0.12, 0.06, black),
    ]),
    ...[0.39, 0.75, 1.11, 1.47].map((z) =>
      box(g.frontStep.x - 0.29, s * 1.46 - 0.155, z, 0.58, 0.31, 0.055, black),
    ),
    ...[g.frontStep.x - 0.24, g.frontStep.x + 0.24].map((x) =>
      tube(p(x, s * 1.35, 0.38), p(x, s * 1.35, 1.62), 0.03, black),
    ),
    tube(p(8.27, y, 1.06), p(8.48, s * 0.73, 0.12), 0.056, black),
  ]);
}
function engine(phase: number, m: Bogies) {
  return [
    ...ends(1, paint, g.half),
    ...runningFrame(g.leading, m, paint, 1.1),
    part('chassis', [
      box(-2.5, -0.85, 1.33, 2.1, 1.7, 0.22, black),
      box(7.06, -1.38, 1.23, 1.6, 2.76, 0.075, black),
      box(8.405, -0.83, 0.125, 0.156, 1.66, 0.135, black),
      box(6.05, -0.73, 1.29, 1.12, 1.46, 0.83, black),
      ...[0.68, 2.66, 4.52].map((x) =>
        box(x, -0.7, 1.32, 0.15, 1.4, 0.73, black),
      ),
    ]),
    ...sides.flatMap((s) => [
      frame(s),
      motion(s, phase, paint.groove, drive, g.cylinder.x),
      cylinders(s),
    ]),
  ];
}
export function bogieTender(
  m: Bogies,
  spec: Pick<typeof g, 'rear' | 'front' | 'half'> = g,
) {
  return [
    ...ends(-1, paint, spec.half),
    part('tender-frame', [
      box(0.632 - spec.half, -0.72, 1.01, spec.half - 3.472, 1.44, 0.25, black),
      box(-2.85, -0.24, 1.04, 0.57, 0.48, 0.12, black),
    ]),
    ...[spec.rear, spec.front].flatMap((x) =>
      turn(
        [
          part(
            'truck:' + x,
            sides.flatMap((s) => truck(x, s, paint)),
          ),
        ],
        x,
        m,
      ),
    ),
  ];
}
export function p35nGear(phase: number, m: Bogies, unit?: S36Unit) {
  return [
    ...(unit === 'tender' ? [] : engine(phase, m)),
    ...(unit === 'engine' ? [] : bogieTender(m)),
    ...g.axles
      .filter((x) => !unit || x < g.joint === (unit === 'tender'))
      .flatMap((x) =>
        turn(wheels(x, phase, paint, radius(x), drive), pivot(x), m),
      ),
  ];
}
