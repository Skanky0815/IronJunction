import { G9, G71, G83 } from '../shared/g9-geometry';
import { g81Phase } from './g81-motion-points';
import { point } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import type { Vec3 } from './modular/assembly';
import { G81, g81Part } from './g81-spec';

export function g81Wheel(
  x: number,
  radius: number,
  side: number,
  driven: boolean,
  rotation = 0,
  includeRim = true,
  spokeCount = driven ? 16 : 10,
  tyre = G81.motion,
) {
  const y = side * 0.78,
    phase = g81Phase(side, rotation);
  return [
    ...(includeRim ? [wheelRim(x, radius, side, driven, tyre)] : []),
    g81Part(
      `wheel:${x}:${side}:spokes`,
      spokes(y, radius, spokeCount, phase),
      'engine',
      point(x),
    ),
    ...(driven ? [weightPart(x, radius, phase, side)] : []),
  ];
}
function wheelRim(
  x: number,
  radius: number,
  side: number,
  driven: boolean,
  tyre: number,
) {
  return g81Part(
    `wheel:${x}:${side}:rim`,
    rim(side * 0.78, radius, side, driven, tyre),
    'engine',
    point(x),
  );
}
function rim(
  y: number,
  radius: number,
  side: number,
  driven: boolean,
  tyre: number,
) {
  return [
    ...ring(y, radius, radius - 0.075, 0.15, tyre, radius),
    ...ring(
      y + side * 0.012,
      radius - 0.045,
      radius - 0.12,
      0.12,
      G81.red,
      radius,
    ),
    tube(
      point(0, y - 0.11, radius),
      point(0, y + 0.11, radius),
      driven ? 0.12 : 0.09,
      G81.red,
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
      G81.red,
    );
  }).flat();
}
function counterweight(y: number, r: number, phase: number, sweep: number) {
  const outline = Array.from({ length: 19 }, (_, i) => {
    const a = phase + Math.PI - sweep + (i * sweep) / 9;
    return point((r - 0.11) * Math.cos(a), 0, r + (r - 0.11) * Math.sin(a));
  });
  return casting(outline, y, 0.055, G81.red);
}

function wheelWeight(
  y: number,
  radius: number,
  phase: number,
  x: number,
  side: number,
) {
  const sweep =
    [0.62, 1.36, 0.88, 0.7][
      (radius === G83.radius && G83.drivers.includes(x)
        ? G83.drivers
        : radius === G71.radius
          ? G71.drivers
          : radius === G9.radius
            ? G9.drivers
            : G81.axles
      ).indexOf(x)
    ] ?? 0.7;
  return counterweight(y + side * 0.025, radius, phase, sweep);
}

function weightPart(x: number, radius: number, phase: number, side: number) {
  return g81Part(
    `wheel:${x}:${side}:counterweight`,
    wheelWeight(side * 0.78, radius, phase, x, side),
    'engine',
    point(x),
  );
}
