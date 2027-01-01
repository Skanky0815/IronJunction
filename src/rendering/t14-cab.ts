import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { extrude } from './t11-tank-body';
import { lining } from './prussian-tank-lining';
import { cityOffsets, cabExtension, T14_COAL } from '../shared/t11-geometry';
import { tiltT11Part } from './t11-hinge';
import { t11Opening } from './t11-motion';

const { black, green, greenLight } = T11;
const sides = [-1, 1];
const d = cityOffsets.t14;
export const rear = T11.cabRear - d.extension - cabExtension('t14');
export const front = -2.3;

export function windowPane(s: number, x: number, w: number, h: number) {
  const y = s * 1.235;
  const z = 2.8;
  const r = 0.075;
  const corners = [
    [x + w - r, z + h - r],
    [x + r, z + h - r],
    [x + r, z + r],
    [x + w - r, z + r],
  ];
  return [
    { ...box(x, y - 0.012, z, w, 0.024, h, T11.glass), alpha: CAB_GLASS_ALPHA },
    ...corners.flatMap(([a, b], i) => {
      const at = (j: number) =>
        p(
          a + r * Math.cos(((i + j) * Math.PI) / 2),
          y + s * 0.036,
          b + r * Math.sin(((i + j) * Math.PI) / 2),
        );
      const c = p(
        a + (i === 0 || i === 3 ? r : -r),
        at(0).y,
        b + (i < 2 ? r : -r),
      );
      const edge = [at(0), at(0.5), at(1)];
      return [surface([c, ...(s < 0 ? edge.reverse() : edge)], green)];
    }),
  ];
}
function windowShade(s: number) {
  return [
    ...extrude(
      [
        [-3.72, 3.65],
        [-3.68, 3.71],
        [-3.09, 3.71],
        [-3.07, 3.65],
      ],
      s * 1.34 - 0.12,
      0.24,
      green,
    ),
    ...[-4.59, -3.81].flatMap((x) =>
      Array.from({ length: 8 }, (_, i) => {
        const ring = (j: number) =>
          p(
            x + 0.066 * Math.cos((j * Math.PI) / 4),
            s * 1.325,
            2.84 + 0.066 * Math.sin((j * Math.PI) / 4),
          );
        return tube(ring(i), ring(i + 1), 0.012, greenLight);
      }),
    ),
  ];
}
export function cabSide(s: number, long = false) {
  const door = -2.97 - (long ? cityOffsets.t141 : d).cab;
  const shift = long ? 0.075 : 0;
  const y = s * 1.235;
  const wall = (a: number, b: number, z: number, h: number) =>
    box(a, y - 0.035, z, b - a, 0.07, h, green);
  return t11Part('cab-side:' + s, [
    wall(rear + shift, door - 0.36, 1.56, 2.21),
    wall(door + 0.36, front + shift, 1.56, 1.24),
    wall(door - 0.36, front + shift, 3.66, 0.11),
    wall(door + 0.36, -3.66, 2.8, 0.86),
    wall(-3.11, -3.02, 2.8, 0.86),
    wall(-2.46, front + shift, 2.8, 0.86),
    wall(-3.02, -2.46, 3.45, 0.21),
    ...windowPane(s, -3.66, 0.55, 0.86),
    ...windowPane(s, -3.02, 0.56, 0.65),
    ...(long
      ? windowShade(s)
      : [
          box(-3.66, y - 0.024, 3.42, 0.55, 0.048, 0.035, greenLight),
          box(-3.405, y - 0.024, 2.8, 0.039, 0.048, 0.62, green),
        ]),
    ...cabTrim(s, door, shift, y),
  ]);
}
const { start, half, top } = T14_COAL;
export function t14Lid(opening: number) {
  return tiltT11Part(
    t11Part(
      'hatch:coal',
      [box(start - rear, -half, 0, rear - start, 2 * half, 0.04, black)],
      p(rear + d.extension, 0, top),
    ),
    'y',
    t11Opening(opening) * 1.35,
  );
}
function bunkerSide(s: number, x: number) {
  const y = s * 1.26;
  return [
    box(x, y - 0.03, 1.56, rear - x, 0.06, 1.14, green),
    ...lining(x + 0.09, rear - 0.07, s * 1.296, 1.67, 2.61),
    ...[1.94, 2.29].map((z, i) =>
      box(x + 0.88 - i * 0.25, s * 1.32 - 0.055, z, 0.25, 0.11, 0.034, black),
    ),
    box(x - 0.045, y - 0.055, 2.7, rear - x + 0.045, 0.11, 0.035, black),
    box(x, s * 0.94 - 0.35, 2.67, rear - x, 0.7, 0.045, green),
    box(start, s * half - 0.025, 2.7, rear - start, 0.05, top - 2.7, green),
    box(start, s * half - 0.04, top - 0.04, rear - start, 0.08, 0.04, black),
    tube(p(x - 0.14, s * 1.05, 2.69), p(x, s * 1.05, 2.44), 0.018, black),
  ];
}
export function bunker() {
  const x = -6.32;
  return [
    t11Part('coal-bunker', [
      box(x, -1.29, 1.56, 0.06, 2.58, 1.14, green),
      box(x, -1.29, 1.56, rear - x, 2.58, 0.06, green),
      ...sides.flatMap((s) => bunkerSide(s, x)),
      box(x - 0.16, -1.31, 2.68, 0.19, 2.62, 0.034, black),
      box(x, -half, 2.68, start - x, half * 2, 0.035, green),
      box(start, -half, 2.7, 0.05, half * 2, top - 2.7, green),
      box(x - 0.15, -1.23, 1.53, 0.2, 2.46, 0.05, black),
    ]),
    t11Part('coal-fill', [
      box(
        start + 0.05,
        -half + 0.03,
        top - 0.11,
        rear - start - 0.05,
        half * 2 - 0.06,
        0.055,
        0x30352b,
        'coal',
      ),
    ]),
  ];
}

function cabTrim(s: number, door: number, shift: number, y: number) {
  return [
    ...sides.map((a) =>
      tube(
        p(door + a * 0.39, s * 1.325, 1.52),
        p(door + a * 0.39, s * 1.325, 2.78),
        0.019,
        black,
      ),
    ),
    ...lining(door + 0.45, front + shift - 0.08, s * 1.277, 1.67, 2.67),
    box(
      door + 0.36,
      y - 0.06,
      2.73,
      front + shift - door - 0.36,
      0.12,
      0.05,
      black,
    ),
    box(rear + shift - 0.03, y - 0.115, 3.746, 3.06, 0.23, 0.048, black),
  ];
}
