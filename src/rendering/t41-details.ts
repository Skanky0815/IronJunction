import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11 as c } from './t11-spec';
import { t11OvalWindow } from './t11-oval-window';
import { CAB_GLASS_ALPHA } from './p8-cab-front';

const { black, green, brass } = c;
const sides = [-1, 1];
export function cabEnd(x: number) {
  const rear = x < -2;
  return [
    box(x - 0.035, -1.3, 1.32, 0.07, 2.6, 1.164, green),
    ...sides.flatMap((s) => [
      box(x - 0.035, s * 0.375 - 0.175, 2.484, 0.07, 0.35, 0.72, green),
      box(x - 0.035, s * 1.213 - 0.087, 2.484, 0.07, 0.174, 0.72, green),
      ...(rear
        ? cabPane(x, s * 0.838, 0.576)
        : t11OvalWindow(x, s * 0.838, 2.844)),
    ]),
    ...cabPane(x, 0, 0.4),
    box(x - 0.035, -1.3, 3.204, 0.07, 2.6, 0.141, green),
    surface(
      Array.from({ length: 13 }, (_, j) => {
        const y = (j - 6) * 0.218;
        return p(x, y, 3.33 + 0.17 * (1 - (y / 1.456) ** 2));
      }),
      green,
    ),
  ];
}
function cabPane(x: number, y: number, width: number) {
  const a = y - width / 2,
    b = y + width / 2;
  return [
    box(x - 0.035, a, 2.484, 0.07, width, 0.104, green),
    box(x - 0.035, a, 3.14, 0.07, width, 0.064, green),
    ...[a, b - 0.072].map((u) =>
      box(x - 0.035, u, 2.588, 0.07, 0.072, 0.552, green),
    ),
    {
      ...surface(
        [
          p(x, a + 0.072, 2.588),
          p(x, b - 0.072, 2.588),
          p(x, b - 0.072, 3.14),
          p(x, a + 0.072, 3.14),
        ],
        c.glass,
      ),
      alpha: CAB_GLASS_ALPHA,
    },
  ];
}
export function roofVent() {
  return [
    box(-2.516, -0.358, 3.454, 0.51, 0.716, 0.172, black),
    box(-2.56, -0.39, 3.624, 0.598, 0.78, 0.036, green),
    ...[3.51, 3.565].map((z) =>
      box(-2.535, -0.302, z, 0.04, 0.604, 0.019, c.greenLight),
    ),
    tube(p(-1.61, 0, 3.485), p(-1.61, 0, 3.682), 0.031, brass),
    tube(p(-1.69, 0, 3.674), p(-1.53, 0, 3.674), 0.026, brass),
  ];
}
export function frontPipe(s: number) {
  const bend = (t: number) =>
    p(
      2.42 + 0.85 * t,
      s * (0.13 + 0.65 * Math.sin(t * 1.57)),
      2.72 - 0.93 * t * t,
    );
  const y = s * 1.12;
  return [
    ...Array.from({ length: 9 }, (_, i) =>
      tube(bend(i / 9), bend((i + 1.14) / 9), 0.075, black),
    ),
    tube(bend(1), p(3.41, y, 1.232), 0.076, black),
    tube(p(3.41, y, 1.19), p(3.416, y, 1.317), 0.111, black),
    box(3.085, y - 0.267, 1.222, 0.75, 0.534, 0.163, black),
    tube(p(2.41, s * 0.117, 2.667), p(2.474, s * 0.214, 2.704), 0.094, black),
  ];
}
export function doorFittings(offset = 0) {
  const at = (a: number, r: number, x: number) =>
    p(x + offset, r * Math.cos(a), 1.97 + r * Math.sin(a));
  return [
    ...Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return tube(at(a, 0.492, 3.838), at(a, 0.594, 3.81), 0.026, black);
    }),
    ...[1.74, 2.2].map((z) =>
      tube(
        p(offset + 3.839, -0.43, z),
        p(offset + 3.839, -0.11, z),
        0.027,
        black,
      ),
    ),
    tube(p(offset + 3.826, 0, 1.97), p(offset + 3.95, 0, 1.97), 0.065, black),
    tube(
      p(offset + 3.932, -0.126, 1.97),
      p(offset + 3.932, 0.126, 1.97),
      0.02,
      c.steel,
    ),
    tube(p(offset + 3.95, 0, 1.97), p(offset + 3.95, 0, 1.77), 0.022, black),
  ];
}
