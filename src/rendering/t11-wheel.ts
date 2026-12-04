import { t11Phase } from './t11-kinematics';
import { point } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import type { Vec3 } from './modular/assembly';
import { T11, t11Part } from './t11-spec';

export function t11Wheel(
  x: number,
  radius: number,
  side: number,
  driven: boolean,
  rotation = 0,
  includeRim = true,
) {
  const y = side * 0.79,
    phase = t11Phase(side, rotation);
  return [
    ...(includeRim
      ? [
          t11Part(
            `wheel:${x}:${side}:rim`,
            rim(y, radius, side, driven),
            point(x),
          ),
        ]
      : []),
    t11Part(
      `wheel:${x}:${side}:spokes`,
      spokes(y, radius, driven ? 16 : 10, phase),
      point(x),
    ),
    ...(driven ? [weightPart(x, radius, phase, side)] : []),
  ];
}
function rim(y: number, radius: number, side: number, driven: boolean) {
  return [
    ...ring(y, radius, radius - 0.075, 0.15, T11.steel, radius),
    ...ring(
      y + side * 0.012,
      radius - 0.045,
      radius - 0.12,
      0.12,
      T11.red,
      radius,
    ),
    tube(
      point(0, y - 0.11, radius),
      point(0, y + 0.11, radius),
      driven ? 0.12 : 0.09,
      T11.red,
    ),
  ];
}
function ring(
  y: number,
  r: number,
  inner: number,
  width: number,
  color: number,
  center: number,
) {
  return Array.from({ length: 32 }, (_, i) =>
    ringSegment(y, r, inner, width, color, center, i),
  ).flat();
}
function ringSegment(
  y: number,
  r: number,
  inner: number,
  width: number,
  color: number,
  center: number,
  i: number,
) {
  const a = (i * Math.PI) / 16,
    b = ((i + 1) * Math.PI) / 16;
  const p = (rr: number, t: number, yy: number) =>
    point(rr * Math.cos(t), yy, center + rr * Math.sin(t));
  const lo = y - width / 2,
    hi = y + width / 2;
  const outerA = p(r, a, lo),
    outerB = p(r, b, lo),
    frontA = p(r, a, hi),
    frontB = p(r, b, hi);
  const innerA = p(inner, a, lo),
    innerB = p(inner, b, lo),
    innerFrontA = p(inner, a, hi),
    innerFrontB = p(inner, b, hi);
  return [
    [outerA, outerB, frontB, frontA],
    [frontA, frontB, innerFrontB, innerFrontA],
    [innerA, innerB, outerB, outerA],
    [innerFrontA, innerFrontB, innerB, innerA],
  ].map((ps) => surface(ps.reverse(), color));
}
function casting(outline: Vec3[], y: number, width: number, color: number) {
  const back = outline.map((p) => ({ ...p, y: y - width / 2 }));
  const front = outline.map((p) => ({ ...p, y: y + width / 2 }));
  return [
    surface(back, color),
    surface([...front].reverse(), color),
    ...back.map((p, i) =>
      surface(
        [
          p,
          front[i],
          front[(i + 1) % front.length],
          back[(i + 1) % back.length],
        ],
        color,
      ),
    ),
  ];
}
function spokes(y: number, r: number, count: number, phase: number) {
  return Array.from({ length: count }, (_, i) => {
    const a = phase + (i * Math.PI * 2) / count;
    const p = (rr: number, w: number) =>
      point(
        rr * Math.cos(a) - w * Math.sin(a),
        0,
        r + rr * Math.sin(a) + w * Math.cos(a),
      );
    return casting(
      [
        p(0.08, -0.032),
        p(r - 0.09, -0.023),
        p(r - 0.09, 0.023),
        p(0.08, 0.032),
      ],
      y,
      0.048,
      T11.red,
    );
  }).flat();
}
function counterweight(y: number, r: number, phase: number, main: boolean) {
  const sweep = main ? 1.08 : 0.68;
  const outline = Array.from({ length: 19 }, (_, i) => {
    const a = phase + Math.PI - sweep + (i * sweep) / 9;
    return point((r - 0.11) * Math.cos(a), 0, r + (r - 0.11) * Math.sin(a));
  });
  return casting(outline, y, 0.055, T11.darkRed);
}

function wheelWeight(
  y: number,
  radius: number,
  phase: number,
  x: number,
  side: number,
) {
  return counterweight(y + side * 0.09, radius, phase, x === T11.axles[1]);
}

function weightPart(x: number, radius: number, phase: number, side: number) {
  return t11Part(
    `wheel:${x}:${side}:counterweight`,
    wheelWeight(side * 0.79, radius, phase, x, side),
    point(x),
  );
}
