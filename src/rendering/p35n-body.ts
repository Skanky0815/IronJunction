import { P35N as g } from '../shared/p35n-geometry';
import { p35nDoor, frontRails, frontWindow, sideWindows } from './p35n-front';
import { fireboxBackhead, CAB_FLOOR, paintedInside } from './cab-interior';
import { BAVARIAN_LOCO_PAINT as b } from './bavarian-loco-paint';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { part, sides, line, trim } from './s36-gear';
const { black, green, gold, steel, iron, shadow } = b;
const z = 2.72;
function boiler() {
  const drum = (x: number, l: number, r: number, c: number) =>
    tube(p(x, 0, z), p(x + l, 0, z), r, c);
  return part('boiler', [
    drum(-0.49, 6.11, 0.784, green),
    drum(5.62, 1.9, 0.808, green),
    ...[-0.27, 0.83, 1.95, 3.04, 4.23, 5.57, 7.44].flatMap((x) => [
      drum(x, 0.067, 0.817, x > 5 ? iron : shadow),
      drum(x + 0.026, 0.015, 0.823, steel),
    ]),
    box(-0.59, -0.79, 1.57, 1.38, 1.58, 1.13, green),
    tube(p(-0.59, 0, 2.7), p(0.79, 0, 2.7), 0.812, green),
    box(5.98, -0.74, 1.71, 1.33, 1.48, 0.46, black),
    ...sides.flatMap(pipes),
  ]);
}
function sandLines(s: number) {
  const at = (x: number, h: number, y = 0.863) => p(x, s * y, h);
  return [
    ...[1.46, 3.86].flatMap((x) =>
      line(
        [
          at(3.43, 3.69, 0.3),
          at(3.43, 3.29, 0.69),
          at(3.43, 2.45, 0.81),
          at(x, 1.77),
          at(x, 0.48, 0.63),
        ],
        black,
        0.027,
      ),
    ),
  ];
}
function pipes(s: number) {
  const at = (x: number, h: number, y = 0.863) => p(x, s * y, h);
  return [
    tube(at(-0.45, 2.92), at(7.43, 2.92), 0.024, steel),
    ...[0.02, 1.4, 2.86, 4.48, 5.82, 7.29].map((x) =>
      tube(at(x, 2.92, 0.71), at(x, 2.92, 0.892), 0.036, iron),
    ),
    ...line(
      [
        at(-0.45, 2.45),
        at(1.6, 2.45),
        at(1.78, 2.31),
        at(5.69, 2.31),
        at(6.32, 1.75, 1.13),
      ],
      iron,
      0.043,
    ),
    ...sandLines(s),
    tube(at(1.51, 2.45), at(1.69, 2.45), 0.082, gold),
    ...line([at(7.31, 2.27, 0.68), at(7.88, 1.31, 1.1)], black, 0.055),
  ];
}
function fittings() {
  const pot = (x: number, h: number, t: number, r: number, c: number) =>
    tube(p(x, 0, h), p(x, 0, t), r, c);
  return part('fittings', [
    pot(6.76, 3.44, 3.59, 0.362, black),
    pot(6.76, 3.59, 4.43, 0.245, black),
    pot(6.76, 4.42, 4.55, 0.303, black),
    pot(6.76, 4.548, 4.552, 0.222, 0x101010),
    pot(2.49, 3.41, 3.62, 0.445, green),
    pot(2.49, 3.62, 3.99, 0.385, green),
    ...[0.37, 0.33, 0.26, 0.16].map((r, i) =>
      pot(2.49, 3.985 + i * 0.046, 4.032 + i * 0.046, r, green),
    ),
    box(3.085, -0.345, 3.39, 0.69, 0.69, 0.53, green),
    box(3.045, -0.38, 3.9, 0.77, 0.76, 0.052, shadow),
    pot(0.28, 3.46, 3.75, 0.235, green),
    ...sides.map((s) =>
      tube(p(0.28, 0.11 * s, 3.74), p(0.28, 0.11 * s, 4.03), 0.079, gold),
    ),
    pot(4.79, 3.45, 3.79, 0.123, green),
    pot(4.79, 3.77, 3.82, 0.159, iron),
  ]);
}
function deck(s: number) {
  const y = 1.09 * s;
  return part('walkway:' + s, [
    box(-0.52, y - 0.341, 1.72, 7.68, 0.682, 0.08, black),
    box(-0.52, 1.401 * s - 0.032, 1.63, 7.68, 0.064, 0.11, shadow),
    ...[0.72, 2.65, 4.58, 5.78].map((x) =>
      tube(p(x, s * 0.63, 1.24), p(x, s * 1.36, 1.7), 0.049, black),
    ),
    ...line(
      [p(7.13, y, 1.75), p(7.62, y, 1.31), p(8.57, y, 1.31)],
      black,
      0.058,
    ),
    ...frontRails(s),
    box(6.3, 1.508 * s - 0.014, 1.205, 0.52, 0.028, 0.14, black),
  ]);
}
export function entryDoor(s: number, opening: number) {
  const handle = p(-0.36, s * 0.078, 0.68);
  const leaf = part(
    'entry:' + s,
    [
      box(-0.46, -0.032, 0, 0.46, 0.064, 0.753, green),
      box(-0.46, -0.055, 0.753, 0.46, 0.11, 0.052, b.wood, 'cabWood'),
      tube(p(-0.36, 0, 0.68), handle, 0.019, iron),
      tube(handle, p(-0.24, s * 0.078, 0.68), 0.019, iron),
      ...[0.095, 0.56].map((h) =>
        tube(p(0, 0, h), p(0, 0, h + 0.1), 0.029, iron),
      ),
    ],
    g.entryHinge(s),
  );
  return { ...leaf, yaw: s * opening * 1.52, anchors: { hinge: p(), handle } };
}
function entrance(s: number) {
  const y = s * 1.438,
    at = (x: number, z: number) => p(x, 1.506 * s, z);
  return [
    box(-2.51, y - 0.04, 2.39, 0.072, 0.08, 1.418, shadow),
    box(-2.49, y - 0.041, 3.682, 0.49, 0.082, 0.126, green),
    ...[-2.477, -2.015].map((x) =>
      tube(at(x, 1.48), at(x, 2.864), 0.025, steel),
    ),
    tube(at(-2.42, 3.51), at(-2.223, 3.71), 0.029, shadow),
  ];
}
function side(s: number, compact: boolean) {
  const y = s * 1.438,
    edge = s * 1.49;
  return part('cab:side:' + s, [
    ...paintedInside(
      [
        box(-2.04, y - 0.041, 1.58, 1.92, 0.082, 1.16, green),
        box(-2.04, y - 0.041, 3.594, 1.92, 0.082, 0.214, green),
      ],
      s > 0 ? 'yMin' : 'yMax',
    ),
    ...sideWindows(s),
    ...entrance(s),
    box(-2.04, edge - 0.028, 2.731, 1.92, 0.056, 0.048, shadow),
    ...trim(edge, -1.974, 1.682, 1.783, 1.007, 0x9b915a),
    ...(compact
      ? [
          box(-1.26, y + s * 0.052 - 0.014, 2.284, 0.56, 0.028, 0.194, black),
          ...trim(s * 1.51, -1.25, 2.294, 0.54, 0.174, gold),
        ]
      : [
          box(-1.47, y + s * 0.052 - 0.014, 2.032, 0.793, 0.028, 0.476, black),
          ...trim(s * 1.51, -1.449, 2.05, 0.75, 0.44, gold),
        ]),
  ]);
}
const roofPoint = (x: number, i: number) =>
  p(x, i * 0.197, 4.145 - 0.00529 * i * i);
function cabRoof() {
  const at = roofPoint,
    back = -2.695,
    front = 0.005;
  return [
    ...Array.from({ length: 16 }, (_, j) => j - 8).flatMap((i) => [
      surface(
        [at(back, i), at(front, i), at(front, i + 1), at(back, i + 1)],
        b.roof,
        'locomotivePaint',
      ),
      ...[front, back, -2.44, -0.36].map((x) =>
        tube(
          at(x, i),
          at(x, i + 1),
          x === back || x === front ? 0.032 : 0.018,
          iron,
        ),
      ),
    ]),
    ...sides.map((s) => tube(at(back, s * 8), at(front, s * 8), 0.044, iron)),
    box(-1.81, -0.47, 4.105, 0.89, 0.94, 0.097, black),
    box(-1.879, -0.52, 4.199, 1.028, 1.04, 0.045, b.roof),
  ];
}
export function cab(openBack = false) {
  return part('cab', [
    {
      ...box(-2.52, -1.49, 1.48, 2.4, 2.98, 0.105, black),
      faceStyles: { zMax: { color: CAB_FLOOR, material: 'platformWood' } },
    },
    box(-0.244, -1.46, 1.57, 0.124, 2.92, 1.18, green),
    box(-0.244, -0.8, 2.74, 0.124, 1.6, 1.066, green),
    ...sides.flatMap(frontWindow),
    ...cabRoof(),
    ...(openBack ? [-0.124] : [-0.124, -2.45]).map((x) =>
      surface(
        Array.from({ length: 17 }, (_, j) => roofPoint(x, j - 8)),
        green,
      ),
    ),
    ...(openBack
      ? []
      : [
          box(-2.493, -1.45, 3.62, 0.086, 2.9, 0.19, green),
          ...sides.map((s) =>
            box(-2.5, s * 1.34 - 0.11, 1.585, 0.083, 0.22, 2.07, green),
          ),
        ]),
  ]);
}
export function cabFittings() {
  return part('backhead', [
    fireboxBackhead({
      x: -0.68,
      half: 0.774,
      bottom: 1.59,
      shoulder: 2.72,
      top: 3.47,
    }),
    box(-0.74, -0.328, 1.71, 0.08, 0.656, 0.438, iron),
    tube(p(-0.822, 0, 1.94), p(-0.735, 0, 1.94), 0.171, black),
    ...sides.flatMap((s) => [
      tube(p(-0.762, s * 0.49, 1.71), p(-0.762, s * 0.49, 3.027), 0.035, gold),
      tube(p(-0.795, s * 0.49, 3.027), p(-0.68, s * 0.49, 3.027), 0.142, gold),
      tube(
        p(-0.805, s * 0.49, 3.027),
        p(-0.795, s * 0.49, 3.027),
        0.116,
        b.gauge,
      ),
      tube(
        p(-0.811, s * 0.49, 3.027),
        p(-0.811, s * 0.49 + 0.052, 3.102),
        0.012,
        black,
      ),
      tube(p(-0.91, s * 0.49, 2.44), p(-0.69, s * 0.49, 2.44), 0.065, iron),
    ]),
  ]);
}
export function bavarianCab(entry: number, compact = false) {
  return [
    cab(),
    cabFittings(),
    ...sides.flatMap((s) => [side(s, compact), entryDoor(s, entry)]),
  ];
}
export function p35nBody(entry = 0) {
  return [
    boiler(),
    p35nDoor(),
    fittings(),
    ...bavarianCab(entry),
    ...sides.map(deck),
    part('pump', [
      tube(p(4.96, -1.014, 1.79), p(4.96, -1.014, 2.62), 0.135, black),
      ...[1.85, 2.13, 2.56].map((h) =>
        tube(p(4.96, -1.014, h), p(4.96, -1.014, h + 0.042), 0.166, steel),
      ),
      ...line(
        [
          p(4.96, -1.014, 2.6),
          p(4.96, -1.014, 2.79),
          p(5.42, -1.014, 2.79),
          p(5.42, -0.69, 2.79),
        ],
        iron,
        0.031,
      ),
    ]),
  ];
}
