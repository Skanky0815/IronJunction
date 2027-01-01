import { CAB_FLOOR, CAB_INSIDE, fireboxBackhead } from './cab-interior';
import { axle, blackened, ebony, iron, pipe, upright } from './cab-hardware';
import { G3 as c, g3Part } from './g3-spec';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';

const sides = [-1, 1];

export function interior(level = false) {
  return [
    g3Part('cab-floor', [
      floor(-2.1, -1.32, 0.36, 2.64, level ? 1.59 : 1.21),
      floor(-1.74, -0.65, 1.53, 1.3),
      ...sides.flatMap((s) => side(s, level)),
    ]),
    g3Part('backhead', [
      tube(p(-0.719, 0, 2.25), p(-0.32, 0, 2.25), 0.65, c.black),
      box(-0.72, -0.63, 1.21, 0.38, 1.26, 1.04, c.black),
      fireboxBackhead({
        x: -0.722,
        half: 0.65,
        bottom: 1.21,
        shoulder: 2.25,
        top: 2.9,
      }),
      ...door(),
      ...sides.flatMap(fittings),
      axle(-0.723, 0, 2.38, 0.076, 0.078, c.brass),
      tube(p(-0.8, 0, 2.38), p(-0.83, 0.42, 2.22), 0.025, iron),
      tube(p(-0.83, 0.42, 2.22), p(-0.98, 0.42, 2.22), 0.031, ebony),
    ]),
  ];
}

function floor(x: number, y: number, length: number, width: number, z = 1.21) {
  return {
    ...box(x, y, z - 0.06, length, width, 0.06, c.black),
    faceStyles: {
      zMax: { color: CAB_FLOOR, material: 'platformWood' as const },
    },
  };
}

function side(s: number, level: boolean) {
  const y = s * 1.12 - 0.2;
  return [
    floor(-1.74, y, 0.29, 0.4, level ? 1.59 : 1.21),
    floor(-1.45, y, 1.08, 0.4, 1.61),
    box(-1.74, s * 0.65 - 0.01, 1.21, 1.36, 0.02, 0.34, blackened),
    box(
      -1.96,
      s * 0.99 - 0.21,
      level ? 1.59 : 1.21,
      0.22,
      0.42,
      level ? 0.08 : 0.46,
      blackened,
    ),
    box(
      -1.98,
      s * 0.99 - 0.225,
      1.67,
      0.26,
      0.45,
      0.04,
      CAB_FLOOR,
      'platformWood',
    ),
    box(-2.03, s * 1.29 - 0.025, 2.406, 1.65, 0.05, 0.04, CAB_FLOOR),
  ];
}

function door() {
  return [
    box(-0.756, -0.32, 1.33, 0.035, 0.64, 0.55, iron),
    axle(-0.756, 0, 1.61, 0.24, 0.042, blackened),
    axle(-0.798, 0, 1.61, 0.2, 0.024, ebony),
    ...sides.map((s) =>
      box(-0.84, -0.23, 1.59 + s * 0.098, 0.023, 0.46, 0.04, iron),
    ),
    upright(-0.85, 0.19, 1.49, 0.23, 0.018, c.steel),
  ];
}

function fittings(s: number) {
  const y = s * 0.49;
  return [
    ...pipe(
      [
        p(-0.744, y, 1.34),
        p(-0.77, y, 1.95),
        p(-0.77, s * 0.55, 2.04),
        p(-0.77, s * 0.55, 2.39),
        p(-0.73, s * 0.55, 2.39),
      ],
      0.022,
      c.copper,
    ),
    upright(-0.79, y, 2, 0.32, 0.025, c.steel),
    ...[1.99, 2.32].map((z) => axle(-0.724, y, z, 0.046, 0.109, c.brass)),
    axle(-0.724, s * 0.26, 2.61, 0.106, 0.065, c.brass),
    axle(-0.789, s * 0.26, 2.61, 0.087, 0.008, CAB_INSIDE),
    tube(p(-0.801, s * 0.26, 2.61), p(-0.801, s * 0.22, 2.663), 0.008, c.black),
  ];
}
