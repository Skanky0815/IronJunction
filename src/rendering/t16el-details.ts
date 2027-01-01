import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { roundedDeck } from './rounded-deck';
import { t11CabRoof } from './t11-cab-roof';
import { windowPane } from './t14-cab';
import { t11WaterLidPosition } from './t11-water-lid';

const { green, greenLight, black, red, darkRed } = T11;

export function alsaceCab(s: number) {
  const y = s * 1.235;
  const wall = (x: number, w: number, z: number, h: number) =>
    box(x, y - 0.035, z, w, 0.07, h, green);
  return t11Part('cab-side:' + s, [
    wall(-4.835, 0.26, 1.56, 2.09),
    wall(-3.855, 1.135, 1.56, 1.24),
    wall(-4.575, 1.855, 3.455, 0.195),
    wall(-3.855, 0.065, 2.8, 0.655),
    wall(-3.325, 0.075, 2.8, 0.655),
    wall(-2.81, 0.09, 2.8, 0.655),
    ...windowPane(s, -3.79, 0.465, 0.655),
    ...windowPane(s, -3.25, 0.44, 0.655),
    box(-4.79, y - 0.06, 3.52, 2.08, 0.12, 0.038, greenLight),
    box(-3.85, y - 0.058, 2.76, 1.12, 0.116, 0.04, greenLight),
    ...[-4.59, -3.84].map((x) =>
      tube(p(x, s * 1.31, 1.57), p(x, s * 1.31, 2.86), 0.02, greenLight),
    ),
  ]);
}

export function alsaceRoof() {
  return t11Part('cab-roof', [
    ...t11CabRoof(-4.94, -2.56, 1.39, 3.65, 0.25),
    box(-4.08, -0.48, 3.85, 1.46, 0.96, 0.175, green),
    ...t11CabRoof(-4.14, -2.56, 0.535, 4.025, 0.035),
  ]);
}

export function alsaceTank(s: number) {
  const y = s > 0 ? 0.79 : -1.3;

  return t11Part('water-tank:' + s, [
    box(-2.72, y, 1.602, 4.19, 0.51, 1.068, green),
    box(-2.72, y - 0.014, 2.67, 4.22, 0.538, 0.03, greenLight),
    box(-2.72, y - 0.01, 1.56, 4.21, 0.53, 0.042, greenLight),
    ...[-1.85, -0.97, -0.09, 0.79, 1.426].map((x) =>
      box(x, s * 1.3 - 0.01, 1.602, 0.029, 0.02, 1.068, greenLight),
    ),
    ...[
      [-2.29, 2.39],
      [-2.02, 1.98],
    ].flatMap(([x, z]) => [
      box(
        x - 0.091,
        s * 1.309 - 0.013,
        z - 0.095,
        0.182,
        0.026,
        0.19,
        greenLight,
      ),
      box(x - 0.064, s * 1.323 - 0.008, z - 0.07, 0.128, 0.016, 0.14, black),
    ]),
    ...waterCollar(s),
  ]);
}

function waterCollar(s: number) {
  const fill = t11WaterLidPosition(s);
  return roundedDeck(2.7, 2.74, green, 0.25, 0.22).map((q) => ({
    ...q,
    points: q.points.map((v) => p(v.x + fill.x, v.y + fill.y, v.z)),
  }));
}

function pump(s: number) {
  const at = (z: number) => p(2.96, s * 1.02, z);
  return [
    box(2.83, s * 1.02 - 0.14, 1.465, 0.26, 0.28, 0.105, black),
    tube(at(1.55), at(2.66), 0.083, black),
    tube(at(1.6), at(1.99), 0.17, black),
    tube(at(2.13), at(2.56), 0.132, green),
    ...[1.6, 1.94, 2.11, 2.53].map((z) =>
      tube(at(z), at(z + 0.045), z < 2 ? 0.189 : 0.153, black),
    ),
    tube(at(2.63), p(2.71, s * 0.95, 2.88), 0.035, black),
    tube(p(2.71, s * 0.95, 2.88), p(1.74, s * 0.95, 2.88), 0.035, black),
    tube(p(1.74, s * 0.95, 2.88), p(1.74, s * 0.35, 3.38), 0.035, black),
    tube(at(1.75), p(1.45, s * 1.02, 1.75), 0.035, black),
  ];
}

export function alsacePipes(s: number) {
  const at = (x: number, z: number) => p(x, s * 0.925, z);
  return t11Part('pipes:' + s, [
    tube(at(-2.72, 3.12), at(3.21, 3.12), 0.022, green),
    tube(at(3.21, 3.12), at(3.79, 2.78), 0.022, black),
    ...[-2.35, -1.15, 0.42, 1.72, 2.84, 3.79].map((x) => {
      const z = x > 3.5 ? 2.78 : 3.12;
      return tube(p(x, s * 0.65, z), at(x, z), 0.019, black);
    }),
    tube(at(1.76, 3.12), at(1.76, 2.15), 0.036, black),
    tube(at(1.76, 2.15), at(2.65, 2.15), 0.036, black),
    tube(at(2.65, 2.15), p(2.65, s * 0.47, 2.15), 0.036, black),
    ...(s > 0 ? pump(s) : []),
  ]);
}

export function alsaceBrakes(s: number, axles: number[]) {
  const y = s * 0.815;
  const inner = s * 0.645;
  return t11Part('brakes:' + s, [
    ...axles.flatMap((x) => [
      tube(p(x - 0.715, inner, 0.5), p(x - 0.715, y, 0.5), 0.029, red),
      box(x - 0.748, y - 0.05, 0.56, 0.07, 0.1, 0.25, darkRed),
      tube(p(x - 0.715, y, 0.5), p(x - 0.685, y, 1.305), 0.029, red),
      tube(p(x - 0.685, y, 1.305), p(x - 0.685, s * 0.51, 1.305), 0.04, red),
    ]),
    box(
      axles[0] - 0.735,
      inner - 0.024,
      0.47,
      axles.at(-1)! - axles[0] + 0.04,
      0.048,
      0.045,
      red,
    ),
  ]);
}

export function alsaceFittings() {
  const at = (z: number) => p(-2.19, 0, z);
  return t11Part('valves', [
    tube(at(3.53), at(3.68), 0.16, black),
    ...[-0.092, 0.092].map((x) =>
      tube(p(-2.19 + x, 0, 3.67), p(-2.19 + x, 0, 3.93), 0.055, greenLight),
    ),
    box(-2.43, -0.039, 3.825, 0.57, 0.078, 0.052, black),
    tube(p(1.71, 0, 3.35), p(1.71, 0, 3.47), 0.42, green),
    tube(p(1.71, 0, 3.84), p(2.18, 0, 3.84), 0.064, green),
    tube(p(2.17, 0, 3.84), p(2.17, 0, 3.39), 0.045, green),
  ]);
}
