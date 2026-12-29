import { panelFrame } from './prussian-panel';
import { paintedInside } from './cab-interior';
import { gable, rearWindows } from './t161-windows';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { part, sides, T161 } from './t161-gear';
import { LOCO_PAINT as paint } from './loco-paint';

const { black, green, red, darkRed } = paint;
const rear = -4.85,
  front = -2.27;
const crown = (x: number, i: number) =>
  p(x, (1.465 * i) / 8, 4.1 - 0.42 * (i / 8) ** 2);
const spans = Array.from({ length: 16 }, (_, i) => i - 8);
function roof() {
  return part(
    'roof',
    spans.map((i) =>
      surface(
        [
          crown(rear, i),
          crown(front, i),
          crown(front, i + 1),
          crown(rear, i + 1),
        ],
        black,
      ),
    ),
  );
}
function wall() {
  return part('cab-back', [
    ...rearWindows(rear),
    ...gable(rear, -1, crown),
    ...gable(front, 1, crown),
    box(rear - 0.026, -0.4, 2.98, 0.026, 0.8, 0.42, black),
    ...sides.flatMap((s) => [
      box(rear - 0.045, s * 0.196 - 0.19, 2.99, 0.022, 0.38, 0.395, green),
      tube(
        p(rear - 0.055, s * 1.41, 2.77),
        p(rear - 0.055, s * 1.41, 3.54),
        0.026,
        black,
      ),
    ]),
  ]);
}
function casing(s: number) {
  const y = s * 1.42;
  return part('cab-return:' + s, [
    ...paintedInside(
      [box(rear, y - 0.045, 2.76, 0.68, 0.09, 0.92, green)],
      s > 0 ? 'yMin' : 'yMax',
    ),
    box(-4.14, y - 0.082, 1.6, 0.64, 0.164, 0.063, green),
    tube(p(-4.13, s * 1.49, 1.68), p(-4.13, s * 1.49, 3.5), 0.03, black),
    box(-4.17, y - 0.072, 2.72, 0.69, 0.144, 0.05, green),
    ...[-4.09, -3.51].map((x) =>
      tube(p(x, s * 1.506, 1.59), p(x, s * 1.506, 2.72), 0.025, green),
    ),
    ...[-3.4, -2.92, -2.38].map((x) =>
      box(x, y - 0.07, 2.76, 0.046, 0.14, 0.82, green),
    ),
    ...[2.78, 3.54].map((z) =>
      box(-3.4, y - 0.07, z, 1.06, 0.14, 0.045, green),
    ),
  ]);
}
function bunker() {
  return part(
    'bunker',
    [
      box(-5.76, -1.412, 1.56, 1.59, 2.824, 1.153, green),
      box(-5.84, -1.47, 2.713, 1.68, 2.94, 0.062, green),
      box(-5.55, -0.86, 2.775, 0.7, 1.72, 0.126, green),
      box(-5.51, -0.82, 2.901, 0.62, 1.64, 0.003, black),
      ...[-0.76, 0, 0.76].flatMap((y) => [
        tube(
          p(-4.89, y - 0.054, 2.974),
          p(-4.89, y + 0.054, 2.974),
          0.034,
          black,
        ),
        box(-4.89, y - 0.02, 2.976, 0.04, 0.04, 0.116, black),
      ]),
      box(-6.07, -1.47, 2.775, 0.43, 2.94, 0.043, 0x927352, 'wagonWood'),
      ...[-1.28, 0, 1.28].map((y) =>
        tube(p(-5.76, y, 2.54), p(-6.01, y, 2.775), 0.024, black),
      ),
    ],
    { 'coal:fill': T161.coal, 'hatch:coal': T161.coalHinge },
  );
}
function fittings(s: number) {
  const y = s * 1.416;
  return part('bunker-trim:' + s, [
    ...panelFrame(-5.615, -4.315, s * 1.418, 1.71, 2.58),
    ...[-5.71, -4.22].map((x) =>
      tube(p(x, y, 1.615), p(x, y, 2.7), 0.023, green),
    ),
    ...[1.62, 2.67].map((z) =>
      tube(p(-5.71, y, z), p(-4.22, y, z), 0.023, green),
    ),
    ...[1.91, 2.29].flatMap((z, i) => {
      const x = -5.01 - i * 0.18;
      return [
        box(x, y - 0.085, z, 0.29, 0.17, 0.047, black),
        box(x + 0.13, y - 0.045, z - 0.085, 0.045, 0.09, 0.085, black),
      ];
    }),
    tube(p(-5.79, s * 0.88, 2.35), p(-5.79, s * 1.28, 2.35), 0.026, black),
    box(-5.49, s * 1.218 - 0.035, 0.86, 1.27, 0.07, 0.55, red),
    ...[-5.5, -4.28].map((x) =>
      box(x, s * 1.238 - 0.043, 0.83, 0.065, 0.086, 0.61, darkRed),
    ),
  ]);
}
export function rearChassis() {
  return [-5.16, -4.68].map((x) =>
    part('reservoir:' + x, [
      tube(p(x, -1.16, 0.59), p(x, 1.16, 0.59), 0.212, red),
      ...sides.flatMap((s) => [
        tube(p(x, s * 1.16, 0.59), p(x, s * 1.225, 0.59), 0.184, red),
        tube(p(x, s * 0.9, 0.59), p(x, s * 0.96, 0.59), 0.23, darkRed),
        box(x - 0.065, s * 0.93 - 0.031, 0.75, 0.13, 0.062, 0.15, darkRed),
      ]),
    ]),
  );
}
export function t161Rear() {
  return [
    wall(),
    roof(),
    bunker(),
    ...sides.flatMap((s) => [casing(s), fittings(s)]),
  ];
}
