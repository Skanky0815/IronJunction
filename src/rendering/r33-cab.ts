import { windowReveal } from './bavarian-cab-window';
import { BAVARIAN_LOCO_PAINT as c } from './bavarian-loco-paint';
import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { water, entryHinge } from './r33-points';
import { part, sides } from './r33-gear';
import { lining, framePanel } from './dxi-lining';
const { black, green, gold } = c;
function tank(s: number) {
  const y = s * 0.99;
  return part('tank:' + s, [
    box(-3.59, y - 0.34, 1.81, 4.52, 0.68, 0.71, green),
    box(-3.59, y - 0.34, 1.437, 1.06, 0.68, 0.373, green),
    box(-3.59, y - 0.354, 2.52, 4.55, 0.708, 0.042, black),
    tube(p(0.32, s * 0.995, 2.55), water(s), 0.185, black),
    ...tankLining(s),
    ...tankMounts(s, y),
  ]);
}
function tankLining(s: number) {
  return lining(
    s * 1.334,
    [
      [-3.59, 1.437],
      [-2.53, 1.437],
      [-2.53, 1.81],
      [0.93, 1.81],
      [0.93, 2.52],
      [-3.59, 2.52],
    ],
    0.046,
  );
}
function tankMounts(s: number, y: number) {
  return [
    ...[-2.23, -1.53, -0.82, -0.1, 0.61].map((x) =>
      box(x, s * 1.333 - 0.008, 1.87, 0.014, 0.016, 0.59, c.shadow),
    ),
    ...[1.9, 2.055, 2.21, 2.365].map((z) =>
      tube(p(-0.14, s * 1.33, z), p(-0.14, s * 1.393, z), 0.02, black),
    ),
    box(-2.54, y - 0.19, 1.434, 0.55, 0.38, 0.38, black),
    ...[-1.85, 0.46].map((x) => box(x, y - 0.07, 1.43, 0.09, 0.14, 0.4, black)),
    tube(p(-2.55, s * 1.22, 1.465), p(0.75, s * 1.22, 1.465), 0.018, black),
    tube(p(0.75, s * 1.22, 1.465), p(0.75, s * 1.22, 1.816), 0.017, black),
  ];
}
function markings(s: number) {
  return part('markings:' + s, [
    box(-1.16, s * 1.349 - 0.014, 2.006, 0.53, 0.028, 0.242, gold),
    box(-1.145, s * 1.367 - 0.006, 2.021, 0.5, 0.012, 0.212, black),
  ]);
}
function side(s: number) {
  const y = s * 1.294;
  return part('cab:side:' + s, [
    ...sideWindow(s, -3.59, -2.86),
    ...sideWindow(s, -2.86, -2.01),
    box(-4.22, y - 0.036, 2.562, 0.194, 0.072, 0.77, green),
    box(-4.22, y - 0.036, 3.257, 2.21, 0.072, 0.155, black),
    ...[-4.254, -3.6].flatMap((x) => [
      tube(p(x, s * 1.399, 1.31), p(x, s * 1.399, 2.73), 0.019, black),
      ...[1.37, 2.68].map((z) =>
        tube(p(Math.max(x, -4.2), s * 1.29, z), p(x, s * 1.41, z), 0.02, black),
      ),
    ]),
    box(-4.22, y - 0.038, 1.437, 0.09, 0.076, 1.125, green),
    box(-4.13, y - 0.038, 1.437, 0.54, 0.076, 0.048, black),
    ...entryCorners(y),
  ]);
}
function entryCorners(y: number) {
  return [-4.026, -3.59].flatMap((x, i) => {
    const edge = (j: number) =>
      p(
        x + (i ? -1 : 1) * 0.108 * (1 - Math.cos((j * Math.PI) / 12)),
        y,
        3.122 + 0.138 * Math.sin((j * Math.PI) / 12),
      );
    return Array.from({ length: 6 }, (_, j) =>
      surface([p(x, y, 3.26), edge(j), edge(j + 1)], green),
    );
  });
}
function door(s: number, entry: number) {
  return {
    ...part(
      'entry-door:' + s,
      [
        box(0, s < 0 ? -0.076 : 0, 0, 0.53, 0.076, 1.023, green),
        ...framePanel(s * 0.08, 0, 0.53, 0, 1.023, 0.047),
        tube(p(0.35, s * 0.108, 0.87), p(0.475, s * 0.108, 0.87), 0.02, black),
        tube(p(0.475, s * 0.07, 0.87), p(0.475, s * 0.108, 0.87), 0.02, black),
      ],
      entryHinge(s),
    ),
    yaw: (-s * entry * Math.PI) / 2,
  };
}
function sideWindow(s: number, left: number, right: number) {
  const center = (left + right) / 2,
    half = (right - left) / 2;
  return [
    ...windowReveal((u, v, d) => p(center - s * u, s * (1.331 + d), 2.91 + v), {
      width: half - 0.104,
      height: 0.255,
      wallWidth: half,
      wallHeight: 0.349,
      shape: 'rounded',
    }),
    ...framePanel(s * 1.334, left, right, 2.562, 3.257, 0.035),
  ];
}
function roundWindow(x: number, k: number, s: number) {
  return windowReveal((u, v, d) => p(x + s * d, k * 0.865 + s * u, 2.947 + v), {
    width: 0.263,
    height: 0.263,
    wallWidth: 0.39,
    wallHeight: 0.39,
    shape: 'round',
  });
}
function end(s: number) {
  const x = s > 0 ? -2.05 : -4.18;
  return part('cab:end:' + s, [
    box(x - 0.04, -1.27, 1.437, 0.08, 2.54, 1.125, green),
    box(x - 0.04, -0.476, 2.562, 0.08, 0.952, 0.775, green),
    ...sides.flatMap((k) => [
      ...roundWindow(x, k, s),
      box(x - 0.04, k * 1.263 - 0.009, 2.56, 0.08, 0.018, 0.78, green),
    ]),
    tube(
      p(x + s * 0.053, -1.235, 2.52),
      p(x + s * 0.053, 1.235, 2.52),
      0.021,
      black,
    ),
    ...rearPanel(s),
  ]);
}
function ventilator() {
  const at = (x: number, y: number) => p(x, y, 3.862 - 0.21 * y * y);
  return [
    box(-2.94, -0.406, 3.568, 1.12, 0.812, 0.244, green),
    ...sides.flatMap((s) => [
      box(-2.91, s * 0.41 - 0.014, 3.699, 1.06, 0.028, 0.075, black),
      tube(
        p(-2.94, s * 0.427, 3.695),
        p(-1.82, s * 0.427, 3.695),
        0.014,
        black,
      ),
    ]),
    ...Array.from({ length: 6 }, (_, i) => {
      const a = (i - 3) * 0.158,
        b = a + 0.158;
      return [
        surface(
          [at(-2.99, a), at(-1.77, a), at(-1.77, b), at(-2.99, b)],
          black,
          'cabMetal',
        ),
        ...[-2.94, -1.82].map((x) =>
          surface([at(x, a), at(x, b), p(x, b, 3.81), p(x, a, 3.81)], green),
        ),
      ];
    }).flat(),
  ];
}
function roof() {
  const at = (x: number, y: number) => p(x, y, 3.707 - 0.172 * y * y);
  return part('roof', [
    ...Array.from({ length: 12 }, (_, i) => {
      const a = (i - 6) * 0.24,
        b = a + 0.24;
      return [
        surface(
          [at(-4.36, a), at(-1.89, a), at(-1.89, b), at(-4.36, b)],
          black,
          'cabMetal',
        ),
        ...[-4.18, -2.05].map((x) =>
          surface([at(x, a), at(x, b), p(x, b, 3.33), p(x, a, 3.33)], green),
        ),
        ...[-4.36, -3.15, -1.89].map((x) =>
          tube(at(x, a), at(x, b), 0.021, black),
        ),
      ];
    }).flat(),
    ...sides.map((s) =>
      tube(at(-4.36, s * 1.429), at(-1.89, s * 1.429), 0.032, black),
    ),
    ...ventilator(),
    tube(p(-3.55, 0, 3.689), p(-3.55, 0, 3.78), 0.071, black),
    tube(p(-3.55, 0, 3.78), p(-3.55, 0, 3.81), 0.11, black),
    tube(p(-1.947, 0.56, 3.61), p(-1.947, 0.56, 3.79), 0.047, gold),
  ]);
}
export function cab(open: boolean, entry: number) {
  return [
    ...sides.flatMap((s) => [tank(s), markings(s)]),
    ...cabShell(open, entry),
  ];
}
function cabShell(open: boolean, entry: number) {
  return [
    ...sides.flatMap((s) => [side(s), door(s, entry), end(s)]),
    part('cab:floor', [
      box(-4.17, -1.25, 1.437, 2.13, 2.5, 0.048, c.wood, 'cabWood'),
    ]),
    part('cab:backhead', [
      tube(p(-2.06, 0, 2.36), p(-2.45, 0, 2.36), 0.62, black),
      box(-2.45, -0.593, 1.48, 0.37, 1.186, 0.88, black),
      ...sides.map((s) =>
        tube(p(-2.45, s * 0.29, 2.63), p(-2.5, s * 0.29, 2.63), 0.087, c.gauge),
      ),
    ]),
    ...(open ? [] : [roof()]),
  ];
}

function rearPanel(s: number) {
  return [
    ...(s > 0
      ? []
      : [
          box(-4.27, -1.24, 1.44, 0.086, 2.48, 1.045, green),
          box(-4.29, -1.25, 2.475, 0.115, 2.5, 0.04, black),
          ...sides.map((k) =>
            box(-4.42, k * 0.95 - 0.088, 1.617, 0.22, 0.176, 0.04, black),
          ),
        ]),
  ];
}
