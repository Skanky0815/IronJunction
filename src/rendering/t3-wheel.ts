import { point } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { t3CrankPhase } from './t3-kinematics';
import { t3CastSpokes, t3Counterweight } from './t3-wheel-casting';
import { T3, t3Part } from './t3-spec';

export function t3Wheel(axle: number, side: number) {
  const y = side * 0.79,
    origin = point(T3.axles[axle]);
  const id = `wheel:${axle}:${side}`;
  return [
    t3Part(
      `${id}:rim`,
      [
        ...ring(y, 0.55, 0.475, 0.16, T3.motion),
        ...ring(y + side * 0.025, 0.498, 0.432, 0.115, T3.red),
      ],
      origin,
    ),
    ...t3WheelMoving(axle, side),
    wheelHub(id, y, origin),
  ];
}
function ring(
  y: number,
  outer: number,
  inner: number,
  width: number,
  color: number,
) {
  return Array.from({ length: 32 }, (_, i) =>
    ringSegment(y, outer, inner, width, color, i),
  ).flat();
}
function ringSegment(
  y: number,
  outer: number,
  inner: number,
  width: number,
  color: number,
  i: number,
) {
  const a = (i * Math.PI) / 16,
    b = ((i + 1) * Math.PI) / 16;
  const p = (r: number, a: number, yy: number) =>
    point(r * Math.cos(a), yy, 0.55 + r * Math.sin(a));
  const lo = y - width / 2,
    hi = y + width / 2;
  return [
    [p(outer, a, lo), p(outer, b, lo), p(outer, b, hi), p(outer, a, hi)],
    [p(outer, a, hi), p(outer, b, hi), p(inner, b, hi), p(inner, a, hi)],
    [p(inner, a, lo), p(inner, b, lo), p(outer, b, lo), p(outer, a, lo)],
    [p(inner, a, hi), p(inner, b, hi), p(inner, b, lo), p(inner, a, lo)],
  ].map((points) => surface(points.reverse(), color));
}

function wheelHub(id: string, y: number, origin: ReturnType<typeof point>) {
  const side = Math.sign(y);
  return t3Part(
    `${id}:hub`,
    [
      tube(point(0, y - 0.1, 0.55), point(0, y + 0.1, 0.55), 0.105, T3.red),
      tube(
        point(0, y + side * 0.1, 0.55),
        point(0, y + side * 0.115, 0.55),
        0.053,
        T3.darkRed,
      ),
    ],
    origin,
  );
}

export function t3WheelMoving(axle: number, side: number, rotation = 0) {
  const phase = t3CrankPhase(side, rotation),
    origin = point(T3.axles[axle]),
    id = `wheel:${axle}:${side}`;
  return [
    t3Part(`${id}:spokes`, t3CastSpokes(side * 0.8, phase), origin),
    t3Part(`${id}:counterweight`, t3Counterweight(side, phase), origin),
  ];
}
