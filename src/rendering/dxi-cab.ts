import { framePanel, tankLining } from './dxi-lining';
import { BAVARIAN_LOCO_PAINT as c } from './bavarian-loco-paint';
import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import {
  part,
  sides,
  bunkerRear,
  coalHinge,
  water,
  entryHinge,
} from './dxi-gear';

const { black, green, gold, iron, shadow } = c;
function tank(s: number) {
  const y = s * 0.982;
  return part('tank:' + s, [
    box(-1.57, y - 0.344, 1.67, 2.99, 0.688, 0.65, green),
    box(1.13, y - 0.344, 1.265, 0.29, 0.688, 0.405, black),
    box(-1.57, y - 0.344, 2.32, 2.99, 0.688, 0.075, black),
    box(-1.57, y - 0.355, 2.395, 3, 0.71, 0.038, black),
    tube(p(1.04, s * 0.99, 2.433), water(s), 0.195, black),
    ...[-1.28, -0.85, 0.78, 1.14].map((x) =>
      box(x, s * 1.328 - 0.005, 1.75, 0.013, 0.01, 0.56, shadow),
    ),
    ...sides.map((k) =>
      tube(
        p(k * 0.84, s * 0.92, 1.55),
        p(k * 1.15, s * 0.92, 1.55),
        0.055,
        iron,
      ),
    ),
    tube(p(-1.5, s * 0.92, 1.42), p(1.17, s * 0.92, 1.42), 0.042, black),
  ]);
}
const windowRear = -3.49,
  windowFront = -2.32;
function markings(s: number) {
  return part('markings:' + s, [
    box(-0.282, s * 1.34 - 0.014, 1.906, 0.564, 0.028, 0.256, gold),
    box(-0.267, s * 1.356 - 0.005, 1.92, 0.534, 0.01, 0.228, black),
    ...framePanel(s * 1.329, bunkerRear, -3.23, 1.272, 2.364),
    ...tankLining(s),
    ...framePanel(s * 1.329, windowFront, -1.53, 2.32, 3.315),
    ...[-3.223, -2.65].map((x) =>
      tube(p(x, s * 1.366, 1.35), p(x, s * 1.366, 2.38), 0.022, black),
    ),
  ]);
}
function side(s: number) {
  const y = s * 1.284;
  const wall = (x: number, z: number, w: number, h: number, color = green) =>
    box(x, y - 0.042, z, w, 0.084, h, color);
  return part('cab:side:' + s, [
    wall(-3.7, 2.36, windowRear + 3.7, 0.955, black),
    wall(-2.65, 1.27, 1.12, 1.05),
    wall(windowFront, 2.32, -1.53 - windowFront, 0.995),
    wall(windowRear, 3.15, windowFront - windowRear, 0.165, black),

    tube(
      p(-2.659, s * 1.325, 2.32),
      p(windowFront, s * 1.325, 2.32),
      0.025,
      black,
    ),
    ...[1.697, 2.01].map((z, i) =>
      box(-3.842 + i * 0.202, s * 1.368 - 0.05, z, 0.232, 0.1, 0.036, black),
    ),
    ...windowCorners(y),
  ]);
}
function windowCorners(y: number) {
  return [windowRear, windowFront].map((x, i) => {
    const d = i ? -1 : 1;
    return surface(
      [
        p(x, y, 2.94),
        p(x + d * 0.054, y, 3.09),
        p(x + d * 0.203, y, 3.15),
        p(x, y, 3.15),
      ],
      black,
    );
  });
}

function window(x: number, y: number, s: number) {
  const at = (r: number, i: number) =>
    p(
      x + s * 0.045,
      y + r * Math.cos((i * Math.PI) / 12),
      2.85 + r * Math.sin((i * Math.PI) / 12),
    );
  return Array.from({ length: 24 }, (_, i) => [
    surface(
      [at(0.308, i), at(0.308, i + 1), at(0.275, i + 1), at(0.275, i)],
      black,
    ),
    tube(at(0.275, i), at(0.275, i + 1), 0.012, c.lining),
  ]).flat();
}
function end(s: number) {
  const x = s > 0 ? -1.57 : -3.66;
  return part('cab:end:' + s, [
    box(
      x - 0.04,
      -1.25,
      s > 0 ? 1.27 : 2.42,
      0.08,
      2.5,
      s > 0 ? 2.045 : 0.895,
      green,
    ),
    ...sides.flatMap((k) => [
      tube(
        p(x, k * 0.873, 2.85),
        p(x + s * 0.044, k * 0.873, 2.85),
        0.285,
        c.glass,
      ),
      ...window(x, 0.873 * k, s),
    ]),
  ]);
}
function roofSkin() {
  const z = (y: number) => 3.582 - 0.137 * y * y;
  const at = (x: number, y: number) => p(x, y, z(y));
  return Array.from({ length: 16 }, (_, i) => {
    const a = (i - 8) * 0.18,
      b = a + 0.18;
    return [
      surface(
        [at(-3.82, a), at(-1.42, a), at(-1.42, b), at(-3.82, b)],
        black,
        'cabMetal',
      ),
      ...[-3.66, -1.57].map((x) =>
        surface([at(x, a), at(x, b), p(x, b, 3.31), p(x, a, 3.31)], green),
      ),
      ...[-3.82, -2.61, -1.42].map((x) =>
        tube(at(x, a), at(x, b), 0.021, black),
      ),
    ];
  }).flat();
}
function roof() {
  const at = (x: number, y: number) => p(x, y, 3.298);
  return part('cab:roof', [
    ...roofSkin(),
    ...sides.map((s) =>
      tube(at(-3.82, s * 1.44), at(-1.42, s * 1.44), 0.032, black),
    ),
    box(-2.85, -0.31, 3.56, 0.48, 0.62, 0.155, iron),
    box(-2.88, -0.335, 3.715, 0.54, 0.67, 0.037, black),
    tube(p(-3.175, 0, 3.57), p(-3.175, 0, 3.814), 0.056, gold),
    tube(p(-3.175, 0, 3.72), p(-3.175, 0, 3.76), 0.094, gold),
  ]);
}
function interior() {
  return part('cab:interior', [
    box(-3.62, -1.24, 1.27, 2.01, 2.48, 0.05, c.wood, 'cabWood'),
    box(-1.98, -0.59, 1.32, 0.39, 1.18, 0.79, black),
    tube(p(-2.01, 0, 2.1), p(-1.59, 0, 2.1), 0.582, black),
    box(-2.045, -0.247, 1.45, 0.065, 0.494, 0.32, iron),
    ...sides.flatMap((s) => [
      tube(p(-2.015, s * 0.31, 2.39), p(-2.065, s * 0.31, 2.39), 0.104, gold),
      tube(p(-2.065, s * 0.31, 2.39), p(-2.07, s * 0.31, 2.39), 0.082, c.gauge),
      tube(p(-2.08, s * 0.31, 2.39), p(-2.08, s * 0.35, 2.448), 0.008, black),
      tube(p(-2, s * 0.507, 1.7), p(-2, s * 0.507, 2.31), 0.019, gold),
    ]),
  ]);
}
function entryDoor(s: number, opening: number) {
  const leaf = part(
    'entry-door:' + s,
    [
      box(0, s * 0.024 - 0.037, 0, 0.543, 0.074, 0.967, green),
      box(0, s * 0.024 - 0.04, 0.957, 0.544, 0.08, 0.024, black),
      ...framePanel(s * 0.063, 0, 0.543, 0, 0.967, 0.044),
      ...[0.144, 0.805].map((z) =>
        tube(p(0, 0, z - 0.056), p(0, 0, z + 0.056), 0.022, black),
      ),
      tube(p(0.476, s * 0.036, 0.839), p(0.476, s * 0.09, 0.839), 0.022, black),
      tube(p(0.476, s * 0.09, 0.839), p(0.377, s * 0.09, 0.839), 0.014, gold),
    ],
    entryHinge(s),
  );
  return { ...leaf, yaw: (-s * opening * Math.PI) / 2 };
}
export function cab(open: boolean, entry: number) {
  return [
    interior(),
    ...sides.flatMap((s) => [
      side(s),
      end(s),
      tank(s),
      markings(s),
      entryDoor(s, entry),
    ]),
    bunker(),
    part(
      'lamp-brackets',
      sides.map((s) =>
        box(
          bunkerRear - 0.166,
          s * 0.95 - 0.085,
          1.24,
          0.29,
          0.17,
          0.032,
          black,
        ),
      ),
    ),
    ...(open ? [] : [roof()]),
  ];
}

function bunker() {
  return part('bunker', [
    box(bunkerRear, -1.326, 1.272, -3.23 - bunkerRear, 2.652, 1.092, green),
    box(
      bunkerRear + 0.03,
      -0.93,
      2.392,
      coalHinge.x - bunkerRear - 0.03,
      1.86,
      0.027,
      c.coal,
      'coal',
    ),
    box(
      bunkerRear - 0.035,
      -1.33,
      2.36,
      -3.216 - bunkerRear,
      2.66,
      0.033,
      shadow,
    ),
  ]);
}
