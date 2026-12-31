import {
  BAVARIAN_LOCO_PAINT as colors,
  paintedBavarianShapes,
} from './bavarian-loco-paint';
import { smokeboxSaddle, insideCylinder } from './s36-front';
import { S36, type S36Unit } from '../shared/s36-geometry';
import type { S36Paint } from './s36-paint';
import {
  point as p,
  transform,
  type Part,
  type Vec3,
} from './modular/assembly';
import { box, tube } from './platform-primitives';
import { t11Wheel } from './t11-wheel';
import {
  T11_MOTION,
  t11CrankPin,
  t11Crosshead,
  t11ValveLink,
} from './t11-kinematics';
import { t11CrossheadShoe } from './t11-crosshead';
import { T11 } from './t11-spec';

import {
  COUPLING_PIVOT_INSET,
  screwCouplingPart,
} from './screw-coupling-model';

export const { black } = colors;
export const gold = colors.gold,
  steel = colors.steel,
  sides = [-1, 1],
  half = S36.half;
export const drive = {
  ...T11_MOTION,
  axles: [1.28, 3.32, 5.36],
  radius: S36.radius,
  pivotX: 5.48,
  pivotZ: 1.41,
  connectingLength: 3.34,
  eccentricLength: 2.16,
  combinationLength: 1.27,
  slideZ: 1.55,
  unionZ: 0.77,
};
export const axles = [
  -9.14,
  -7.59,
  -5.35,
  -3.8,
  -1.05,
  ...drive.axles,
  6.95,
  9.1,
];
export function part(id: string, shapes: Part['shapes'], origin = p()): Part {
  return {
    id: 's36:' + id,
    parent: 's36',
    origin,
    shapes: paintedBavarianShapes(shapes),
  };
}
export function line(points: Vec3[], color: number, r = 0.014) {
  return points.slice(1).map((b, i) => tube(points[i], b, r, color));
}
export function trim(
  y: number,
  x: number,
  z: number,
  w: number,
  h: number,
  color = colors.lining,
) {
  return line(
    [
      p(x, y, z),
      p(x + w, y, z),
      p(x + w, y, z + h),
      p(x, y, z + h),
      p(x, y, z),
    ],
    color,
    0.012,
  );
}
export function radius(x: number) {
  return drive.axles.includes(x)
    ? S36.radius
    : x === -1.05
      ? 0.603
      : x < -2
        ? 0.503
        : 0.475;
}
function wheelPaint(shapes: Part['shapes'], paint: S36Paint) {
  return shapes.map((q) => ({
    ...q,
    color: q.color === T11.motion ? steel : paint.wheels,
  }));
}
export function wheels(
  x: number,
  phase: number,
  paint: S36Paint,
  r = radius(x),
  profile: typeof drive & { crankSeparation?: number } = drive,
) {
  return [
    part('axle:' + x, [tube(p(x, -0.81, r), p(x, 0.81, r), 0.09, paint.axle)]),
    ...sides.flatMap((s) =>
      t11Wheel(
        x,
        r,
        s,
        r === profile.radius,
        (phase * profile.radius) / r,
        true,
        x === profile.axles[1],
        profile.crankSeparation,
      ).map((w) => part(w.id.slice(4), wheelPaint(w.shapes, paint), w.origin)),
    ),
  ];
}
function rod(a: Vec3, b: Vec3, s: number, r: number, groove: number) {
  const face = (v: Vec3) => p(v.x, v.y + s * r, v.z);
  return [tube(a, b, r, steel), tube(face(a), face(b), r * 0.32, groove)];
}
export function motion(
  s: number,
  phase: number,
  groove: number,
  profile = drive,
  cylinder = 8.04,
  coupled = profile.axles,
) {
  const center = coupled.indexOf(profile.axles[1]);
  const pins = coupled.map((x) => t11CrankPin(x, s, phase, profile)),
    head = t11Crosshead(s, phase, profile),
    v = t11ValveLink(s, phase, profile),
    y = s * 1.2;
  return part('rods:' + s, [
    ...pins.slice(1).flatMap((q, i) => rod(pins[i], q, s, 0.055, groove)),
    ...pins.flatMap((q, i) => [
      tube(
        p(q.x, s * 0.9, q.z),
        p(q.x, s * (i === center ? 1.19 : 1.11), q.z),
        0.105,
        steel,
      ),
      tube(p(q.x, s * 1.09, q.z), p(q.x, s * 1.12, q.z), 0.056, black),
    ]),
    ...rod(p(pins[center].x, s * 1.14, pins[center].z), head, s, 0.066, groove),
    ...t11CrossheadShoe(head),
    tube(head, p(cylinder - 0.28, head.y, head.z), 0.048, steel),
    ...valve(pins[center], head, v, y, cylinder),
  ]);
}
function valve(
  pin: Vec3,
  head: Vec3,
  v: ReturnType<typeof t11ValveLink>,
  y: number,
  cylinder: number,
) {
  return [
    ...line(
      [
        p(pin.x, y, pin.z),
        v.eccentric,
        v.bottom,
        v.pivot,
        v.joint,
        v.upper,
        v.lower,
        v.union,
        head,
      ],
      steel,
      0.033,
    ),
    tube(v.slide, p(cylinder - 0.18, y, v.slide.z), 0.035, steel),
    ...Object.values(v).map((q) =>
      tube(p(q.x, y - 0.04, q.z), p(q.x, y + 0.04, q.z), 0.052, steel),
    ),
  ];
}
function cylinders(s: number, paint: S36Paint) {
  const green = paint.body;
  const y = s * 1.14;
  return part('cylinders:' + s, [
    tube(p(7.56, y, 1), p(8.52, y, 1), 0.403, green),
    box(7.56, y - 0.38, 1, 0.96, 0.76, 0.73, green),
    ...(paint.lined ? trim(s * 1.526, 7.61, 1.05, 0.86, 0.61) : []),
    ...[7.5, 8.5].flatMap((x) => [
      tube(p(x, y, 1), p(x + 0.08, y, 1), 0.42, black),
      tube(p(x, y, 1.55), p(x + 0.09, y, 1.55), 0.18, black),
    ]),
    tube(p(8.58, y, 1), p(8.66, y, 1), 0.32, steel),
    tube(p(8.66, y, 1), p(8.79, y, 1), 0.125, black),
    ...insideCylinder(s),
    box(5.96, y - 0.1, 1.08, 1.64, 0.2, 0.08, steel),
    box(5.45, y - 0.08, 1.36, 0.1, 0.16, 0.62, black),
    tube(p(5.45, y, 1.91), p(6.11, y, 1.12), 0.048, black),
    box(5.96, y - 0.1, 0.68, 1.62, 0.2, 0.056, black),
  ]);
}
export function truck(x: number, s: number, paint: S36Paint, span = 0.775) {
  const y = s * 1.01;
  return [
    box(x - 0.99, y - 0.085, 0.51, 1.98, 0.17, 0.34, paint.frame),
    ...sides.flatMap((k) => {
      const u = x + k * span;
      return [
        box(u - 0.18, y - 0.125, 0.35, 0.36, 0.25, 0.32, paint.frameShadow),
        tube(p(u, y, 0.51), p(u, s * 1.19, 0.51), 0.124, paint.frame),
        box(u - 0.31, y - 0.08, 0.84, 0.62, 0.16, 0.075, paint.axle),
        ...sides.map((j) =>
          tube(p(u + j * 0.23, y, 0.9), p(u + j * 0.23, y, 1.06), 0.078, black),
        ),
      ];
    }),
    box(x - 0.25, y - 0.11, 0.47, 0.5, 0.22, 0.13, paint.frameShadow),
    box(x - 0.43, y - 0.101, 0.63, 0.86, 0.202, 0.085, black),
    tube(p(x, y, 0.77), p(x, y, 1.1), 0.115, paint.frameShadow),
  ];
}
function frame(s: number, paint: S36Paint) {
  const y = s * 0.59;
  return part('frame:' + s, [
    box(-2.39, y - 0.055, 1.09, 12.41, 0.11, 0.26, paint.frameShadow),
    box(-2.39, y - 0.055, 0.73, 12.41, 0.11, 0.14, paint.frame),
    ...axles
      .slice(5, 8)
      .map((x) => box(x - 0.15, y - 0.06, 0.75, 0.3, 0.12, 0.55, paint.frame)),

    ...[-2.2, -1.8].map((x) =>
      tube(p(x, 1.34 * s, 0.35), p(x, 1.34 * s, 1.67), 0.032, black),
    ),
    ...[0.37, 0.78, 1.19, 1.6].map((z) =>
      box(-2.31, 1.39 * s - 0.12, z, 0.62, 0.24, 0.055, black),
    ),
    ...drive.axles.map((x) =>
      tube(
        p(x - 0.57, s * 0.88, 1.87),
        p(x + 0.57, s * 0.88, 1.87),
        0.043,
        black,
      ),
    ),
    tube(p(9.49, y, 0.97), p(9.67, s * 0.745, 0.11), 0.055, black),
  ]);
}
export function ends(s: number, paint: S36Paint, half = S36.half) {
  const x = s * (half - 0.65),
    beam = s > 0 ? paint.frame : paint.rearBeam;
  return [
    part('beam:' + s, [
      box(x - 0.07, -1.4, 0.85, 0.14, 2.8, 0.42, beam),
      ...sides.flatMap((k) => {
        const at = (d: number) => p(x + s * d, k * 0.875, 1.04);
        return [
          tube(at(0), at(0.36), 0.121, black),
          tube(at(0.36), at(0.61), 0.077, steel),
          tube(at(0.61), at(0.65), 0.21, black),
        ];
      }),
    ]),
    {
      ...part(
        'hook:' + s,
        screwCouplingPart('hang').shapes,
        p(s * (half - COUPLING_PIVOT_INSET)),
      ),
      yaw: s < 0 ? Math.PI : 0,
    },
  ];
}
export function runningFrame(
  x: number,
  m: Bogies,
  paint: S36Paint,
  span = x === S36.leading ? 1.075 : 0,
) {
  const frame = part(
    'running-frame:' + x,
    sides.flatMap((k) => {
      const y = k * 0.52;
      return [
        box(
          x - span - 0.16,
          y - 0.06,
          0.55,
          2 * span + 0.32,
          0.12,
          0.17,
          paint.frameShadow,
        ),
        ...(span ? [-span, span] : [0]).map((d) =>
          box(x + d - 0.15, y - 0.06, 0.45, 0.3, 0.12, 0.42, paint.frame),
        ),
      ];
    }),
  );
  return turn([frame], x, m);
}
function engine(phase: number, paint: S36Paint, m: Bogies) {
  return [
    part('chassis', [
      box(-2.42, -0.75, 1.34, 2.13, 1.5, 0.3, black),
      box(8.53, -1.37, 1.27, 1.56, 2.74, 0.075, black),
      box(-0.49, -0.65, 1.35, 0.72, 1.3, 0.61, black),
      ...[2.26, 4.34, 6.42].map((x) =>
        box(x - 0.065, -0.71, 1.35, 0.13, 1.42, 0.74, black),
      ),
      ...smokeboxSaddle(paint.smokebox),
    ]),
    ...ends(1, paint),
    ...runningFrame(S36.leading, m, paint),
    ...runningFrame(S36.trailing, m, paint),
    ...sides.flatMap((s) => [
      frame(s, paint),
      motion(s, phase, paint.groove),
      cylinders(s, paint),
    ]),
  ];
}

export type Bogies = Record<number, { x: number; y: number; yaw: number }>;
export function swivel(v: Vec3, x: number, m: Bogies) {
  const pose = m[x];
  return pose
    ? transform(p(v.x - x, v.y, v.z), p(pose.x, pose.y), pose.yaw)
    : v;
}
export function pivot(x: number) {
  if (x < S36.tenderCenter) return S36.rear;
  if (x < S36.joint) return S36.front;
  if (x > 6) return S36.leading;
  return x;
}
export function turn(parts: Part[], x: number, m: Bogies) {
  if (!m[x]) return parts;
  return parts.map((q) => ({
    ...q,
    origin: swivel(q.origin, x, m),
    yaw: (q.yaw ?? 0) + m[x].yaw,
  }));
}
function tenderGear(paint: S36Paint, m: Bogies) {
  return [
    part('tender-frame', [
      box(-10.04, -0.7, 1.03, 7.26, 1.4, 0.25, black),
      box(-2.79, -0.23, 1.04, 0.55, 0.46, 0.12, black),
    ]),
    ...ends(-1, paint),
    ...[S36.rear, S36.front].flatMap((x) =>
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
export function gear(
  phase: number,
  paint: S36Paint,
  m: Bogies,
  unit?: S36Unit,
) {
  return [
    ...(unit === 'tender' ? [] : engine(phase, paint, m)),
    ...(unit === 'engine' ? [] : tenderGear(paint, m)),
    ...axles
      .filter((x) => !unit || x < S36.joint === (unit === 'tender'))
      .flatMap((x) => turn(wheels(x, phase, paint), pivot(x), m)),
  ];
}
