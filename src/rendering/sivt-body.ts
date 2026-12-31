import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { t11CabRoof } from './t11-cab-roof';
import { t11OvalWindow } from './t11-oval-window';
import { cabCorner } from './t51-model';
import { extrude } from './t11-tank-body';
import { lining, paintedBorder } from './itv-lining';
import { t11SmokeboxDoor } from './t11-smokebox-door';
const g = cityLayouts.sivt;
const { green, greenLight, red, black, brass } = c;
const sides = [-1, 1];
const at = (x: number) => p(x, 0, g.boilerZ);
export function dresdenBody() {
  return [
    roof(),
    t11Part('cab-floor', [
      box(-4.54, -1.24, 1.442, 2.2, 2.48, 0.038, black),
      box(-2.8, -0.52, 1.48, 0.45, 1.04, 1.29, black),
    ]),
    t11Part('coal-bunker', [
      box(-5.31, -1.33, 1.442, 0.735, 2.66, 1.06, green),
      box(-5.28, -1.28, 2.502, 0.68, 2.56, 0.028, 0x211c19, 'coal'),
    ]),
    ...[-4.54, -2.375].map(endWall),
    ...sides.map(sideWall),
    ...sides.map(tank),
    ...boiler(),
  ];
}
function roof() {
  return t11Part('cab-roof', [
    ...sides.flatMap((s) => [
      box(-4.65, s * 1.356 - 0.02, 3.456, 2.44, 0.04, 0.055, black),
      tube(p(-4.26, s * 0.69, 3.6), p(-4.26, s * 0.69, 3.79), 0.016, black),
      tube(p(-4.26, s * 0.69, 3.79), p(-3.92, s * 0.69, 3.79), 0.016, black),
      tube(p(-3.92, s * 0.69, 3.79), p(-3.92, s * 0.69, 3.6), 0.016, black),
    ]),
    ...t11CabRoof(-4.66, -2.2, 1.39, 3.47, 0.226),
    box(-3.9, -0.51, 3.65, 1.55, 1.02, 0.244, black),
    ...t11CabRoof(-3.99, -2.26, 0.59, 3.894, 0.068),
    ...sides.map((s) =>
      box(-3.82, s * 0.515 - 0.014, 3.72, 1.38, 0.028, 0.1, green),
    ),
  ]);
}
function endWall(x: number, i: number) {
  return t11Part('cab-wall:' + i, [
    box(x - 0.035, -1.26, 1.442, 0.07, 2.52, 1.198, green),
    box(x - 0.035, -0.562, 2.64, 0.07, 1.124, 0.72, green),
    ...sides.flatMap((s) => [
      ...t11OvalWindow(x, s * 0.85, 3),
      box(x - 0.035, s * 1.199 - 0.061, 2.64, 0.07, 0.122, 0.72, green),
    ]),
    box(x - 0.035, -1.26, 3.36, 0.07, 2.52, 0.15, green),
    surface(
      Array.from({ length: 13 }, (_, j) => {
        const y = (j - 6) * 0.21;
        return p(x, y, 3.47 + 0.226 * (1 - (y / 1.39) ** 2));
      }),
      green,
    ),
  ]);
}
function sideWall(s: number) {
  const y = s * 1.295 - 0.035;
  return t11Part('cab-side:' + s, [
    box(-4.575, y, 1.442, 0.375, 0.07, 2.028, green),
    box(-4.2, y, 3.38, 1.86, 0.07, 0.09, green),
    box(-4.2, y, 1.442, 0.58, 0.07, 1.06, green),
    box(-3.62, y, 1.442, 1.28, 0.07, 1.128, green),
    box(-3.62, y, 2.57, 0.13, 0.07, 0.81, green),
    box(-2.72, y, 2.57, 0.38, 0.07, 0.81, green),
    ...windowFrame(s, y),
    box(-4.18, s * 1.34 - 0.022, 2.492, 0.522, 0.044, 0.036, greenLight),
    ...[-4.19, -3.64].flatMap((x) =>
      [1.49, 2.59].map((z) =>
        tube(p(x, s * 1.31, z), p(x, s * 1.38, z), 0.018, greenLight),
      ),
    ),
    ...cabCorner(-4.2, 3.38, 0.15, -0.17, y),
    ...cabCorner(-3.62, 3.38, -0.15, -0.17, y),
    ...[-4.19, -3.64].map((x) =>
      tube(p(x, s * 1.38, 1.46), p(x, s * 1.38, 2.63), 0.023, greenLight),
    ),
    ...lining(s, -3.575, 1.19, 1.48, 1.05, 1.335),
    ...lining(s, -5.27, 1.022, 1.48, 0.98, 1.335),
    ...[1.79, 2.15].map((z) =>
      box(-5.18, s * 1.381 - 0.055, z, 0.31, 0.11, 0.041, black),
    ),
  ]);
}
function windowFrame(s: number, y: number) {
  const outer = s * 1.34 - 0.021;
  return [
    box(-3.49, y, 3.316, 0.77, 0.07, 0.064, green),
    ...[-3.49, -2.72].flatMap((x, i) => [
      ...cabCorner(x, 3.316, i ? -0.071 : 0.071, -0.069, y),
      ...cabCorner(x, 2.57, i ? -0.071 : 0.071, 0.069, y),
      box(x - 0.017, outer, 2.57, 0.034, 0.042, 0.746, greenLight),
    ]),
    ...[2.552, 3.303].map((z) =>
      box(-3.51, outer, z, 0.81, 0.042, 0.031, greenLight),
    ),
    box(-3.123, y, 2.57, 0.044, 0.07, 0.746, greenLight),
    {
      ...box(-3.079, y + 0.024, 2.57, 0.359, 0.022, 0.746, c.glass),
      alpha: CAB_GLASS_ALPHA,
    },
    tube(
      p(-3.58, s * 1.357, 2.535),
      p(-2.39, s * 1.357, 2.535),
      0.021,
      greenLight,
    ),
  ];
}
function outline(d: number): [number, number][] {
  return [
    [-2.34 + d, 1.442 + d],
    [-2.34 + d, 2.57 - d],
    [1.78 - d, 2.57 - d],
    [1.78 - d, 1.442 + d],
    [1.46 + d, 1.442 + d],
    [1.46 + d, 1.57],
    [1.438 + d * 0.94, 1.65 + d * 0.36],
    [1.36 + d * 0.6, 1.737 + d * 0.8],
    [1.25 + d * 0.22, 1.77 + d * 0.975],
    [1.08, 1.785 + d],
    [-1.17, 1.785 + d],
    [-1.34 - d * 0.22, 1.77 + d * 0.975],
    [-1.45 - d * 0.6, 1.737 + d * 0.8],
    [-1.528 - d * 0.94, 1.65 + d * 0.36],
    [-1.55 - d, 1.57],
    [-1.55 - d, 1.442 + d],
  ];
}
function tank(s: number) {
  const y = s * 1.08;
  const [rearBottom, rearTop, ...profile] = outline(0);
  return t11Part('tank:' + s, [
    ...extrude(
      [rearTop, rearBottom, ...profile.reverse()],
      y - 0.25,
      0.5,
      green,
    ),
    box(-2.19, s * 1.344 - 0.015, 1.59, 0.492, 0.03, 0.256, greenLight),
    box(-2.171, s * 1.364 - 0.011, 1.609, 0.454, 0.022, 0.218, green),
    ...[-2.115, -1.82].map((x) =>
      box(x, s * 1.38 - 0.018, 1.806, 0.072, 0.036, 0.042, black),
    ),
    ...paintedBorder(s, 1.335, (d) => outline(d + 0.036)),
    tube(p(-2.34, s * 1.32, 2.57), p(1.78, s * 1.32, 2.57), 0.023, greenLight),
    tube(p(-1.96, y, 2.57), p(-1.96, y, 2.619), 0.18, green),
  ]);
}
function boiler() {
  const q = (z: number) => p(2, 0, z);
  return [
    t11Part('boiler', [
      tube(at(-2.34), at(1.98), 0.65, green),
      ...[-2.21, -1.02, 0.53, 1.91].map((x) =>
        tube(at(x), at(x + 0.038), 0.664, black),
      ),
      tube(p(0.04, 0, 2.67), p(0.04, 0, 3.531), 0.302, green),
      tube(p(-1.84, 0, 2.76), p(-1.84, 0, 3.24), 0.232, green),
      ...sides.flatMap(pipes),
    ]),
    t11Part('steam-dome', [
      tube(q(2.64), q(3.49), 0.42, green),
      tube(q(3.49), q(3.57), 0.39, green),
      tube(q(3.57), q(3.61), 0.322, green),
      tube(q(3.61), q(3.72), 0.034, brass),
    ]),
    chimney(),
    t11Part('smokebox', [
      tube(at(1.98), at(3.97), 0.67, black),
      box(2, -0.54, 1.442, 1.96, 1.08, 0.44, black),
      ...pump(),
    ]),
    door(),
  ];
}
function door() {
  return t11Part(
    'smokebox-door',
    t11SmokeboxDoor(),
    p(-0.53, 0, g.boilerZ - c.boilerZ),
  );
}
function pipes(s: number) {
  const y = s * 0.715,
    valve = (z: number) => p(-1.84, s * 0.112, z);
  return [
    tube(valve(3.24), valve(3.87), 0.048, brass),
    tube(valve(3.47), valve(3.76), 0.08, black),
    tube(p(-2.34, y, 2.68), p(3.87, y, 2.68), 0.019, greenLight),
    ...[-2, -0.89, 0.71, 2.05, 3.79].map((x) =>
      tube(p(x, s * 0.43, 2.68), p(x, y, 2.68), 0.023, black),
    ),
    box(2.01, s * 0.835 - 0.325, 1.442, 0.86, 0.65, 0.676, black),
    tube(p(2.047, s * 1.16, 2.118), p(2.83, s * 1.16, 2.118), 0.034, black),
    tube(p(1.81, s * 0.75, 2.82), p(2.61, s * 0.75, 2.61), 0.027, black),
    tube(p(2.61, s * 0.75, 2.61), p(2.61, s * 0.75, 2.09), 0.027, black),
    ...sides.flatMap((dir) => sandPipe(s, dir)),
  ];
}
function sandPipe(s: number, dir: number) {
  const bend = p(0.04 + dir * 0.785, s * 0.712, 2.44),
    deck = p(dir * 1.44, s * 0.715, 1.43);
  return [
    tube(p(0.04, s * 0.31, 3.14), bend, 0.024, black),
    tube(bend, deck, 0.024, black),
    tube(deck, p(dir * 1.84, s * 0.71, 0.125), 0.023, red),
  ];
}
function pump() {
  const q = (z: number) => p(3.57, 0.845, z);
  return [
    tube(p(3.57, 0.845, 2.24), p(3.77, 0.845, 2.09), 0.021, black),
    tube(p(3.77, 0.845, 2.09), p(3.77, 0.845, 1.47), 0.021, black),
    tube(q(1.442), q(2.26), 0.086, black),
    tube(q(1.76), q(2.05), 0.146, black),
    ...[1.49, 1.75, 2.05, 2.19].map((z) =>
      tube(q(z), q(z + 0.043), 0.159, black),
    ),
    tube(q(2.24), p(3.57, 0.58, 2.24), 0.042, black),
  ];
}
function chimneyShell() {
  const q = (i: number, z: number, radius: number) =>
    p(
      g.chimney + radius * Math.cos((i * Math.PI) / 10),
      radius * Math.sin((i * Math.PI) / 10),
      z,
    );
  return q;
}
function chimney() {
  const q = chimneyShell();
  return t11Part('chimney', [
    tube(p(g.chimney, 0, 2.8), p(g.chimney, 0, 2.95), 0.317, black),
    tube(p(g.chimney, 0, 2.95), p(g.chimney, 0, 3.01), 0.243, black),
    tube(p(g.chimney, 0, 3.33), p(g.chimney, 0, 3.37), 0.184, black),
    tube(p(g.chimney, 0, 2.89), p(g.chimney, 0, 3.35), 0.172, black),
    ...Array.from({ length: 20 }, (_, i) =>
      surface(
        [
          q(i, 3.35, 0.172),
          q(i + 1, 3.35, 0.172),
          q(i + 1, g.height, 0.261),
          q(i, g.height, 0.261),
        ],
        black,
      ),
    ),
    tube(
      p(g.chimney, 0, g.height - 0.039),
      p(g.chimney, 0, g.height),
      0.302,
      black,
    ),
  ]);
}
