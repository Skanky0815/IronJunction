import { cabWindow } from './s3-cab-window';
import { P7 as g } from '../shared/s3-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { sidePrism } from './g3-shapes';
import { line } from './s3-frame';
import { axleBox } from './s3-tender';

const sides = [-1, 1];
export function frankfurtTender(back: number) {
  return g3Part(
    'tender-body',
    [
      box(back, -1.367, 1.21, -2.62 - back, 2.734, 1.46, c.green),
      box(back, -1.23, 2.67, -7.03 - back, 2.46, 0.16, c.green),
      box(-3.13, -1.23, 2.67, 0.35, 2.46, 0.16, c.green),
      ...sides.flatMap((s) => tankSide(s, back)),
      ...sides.flatMap(coal),
    ],
    'tender',
  );
}
function tankSide(s: number, back: number) {
  const profile: [number, number][] = [
    [back, 2.67],
    [back, 2.85],
    [-2.92, 2.85],
    [-2.83, 2.82],
    [-2.78, 2.71],
    [-2.62, 2.67],
  ];
  return [
    ...sidePrism(
      profile,
      s > 0 ? 1.23 : -1.367,
      s > 0 ? 1.367 : -1.23,
      c.green,
    ),
    ...line(profile.slice(1), s * 1.35, c.greenLight, 0.021),
    box(-2.63, s * 1.324 - 0.032, 1.21, 0.27, 0.064, 1.2, c.green),
    tube(p(-2.4, s * 1.325, 2.41), p(-2.4, s * 1.325, 2.62), 0.019, c.black),
    tube(p(-2.62, s * 1.325, 2.62), p(-2.4, s * 1.325, 2.62), 0.019, c.black),
  ];
}
function coal(s: number) {
  const ridge = [
    [-7.03, 2.84],
    [-6.3, 2.96],
    [-5.28, 3.04],
    [-4.34, 3],
    [-3.13, 2.85],
  ];
  const at = (i: number, y: number) =>
    p(ridge[i][0], y, y === 0 ? ridge[i][1] : 2.81);
  return ridge.slice(1).map((_, i) => {
    const face = [at(i, 0), at(i + 1, 0), at(i + 1, s * 1.23), at(i, s * 1.23)];
    return surface(s > 0 ? face : face.reverse(), c.black, 'coal');
  });
}
export function pilot(s: number) {
  const [a, b] = g.leading,
    y = 1.045 * s;
  return [
    box(a - 0.39, y - 0.064, 0.46, b - a + 0.78, 0.128, 0.28, c.red),
    box(a + 0.21, y - 0.062, 0.27, b - a - 0.42, 0.124, 0.2, c.red),
    ...g.leading.flatMap((x) => axleBox(x, s)),
    tube(p(5.31, s * 0.99, 1.18), p(6.99, s * 0.99, 1.18), 0.161, c.red),
    ...[5.46, 6.83].map((x) =>
      box(x, s * 0.99 - 0.05, 1.26, 0.074, 0.1, 0.15, c.darkRed),
    ),
    ...[5.86, 6.16].map((x) =>
      tube(p(x, s * 1.32, 1.49), p(x, s * 1.32, 0.91), 0.018, c.red),
    ),
    box(5.81, s * 1.31 - 0.103, 0.89, 0.4, 0.206, 0.036, c.red),
    tube(p(5.86, s * 1.32, 1.49), p(6.16, s * 1.32, 1.49), 0.018, c.black),
  ];
}
const deck = [
  [-2.08, 1.22],
  [-1.46, 1.22],
  [-1.34, 1.25],
  [-1.04, 1.45],
  [-0.94, 1.47],
  [7.08, 1.47],
  [7.2, 1.43],
  [7.44, 1.23],
  [7.57, 1.19],
  [g.front, 1.19],
];
export function runningBoard(s: number) {
  const at = (i: number, y: number, d = 0) =>
    p(deck[i][0], s * y, deck[i][1] - d);
  return deck.slice(1).flatMap((_, i) => {
    const a = s > 0 ? i : i + 1,
      b = s > 0 ? i + 1 : i;
    return [
      surface([at(a, 0.56), at(b, 0.56), at(b, 1.35), at(a, 1.35)], c.black),
      surface(
        [at(a, 1.35), at(b, 1.35), at(b, 1.35, 0.077), at(a, 1.35, 0.077)],
        c.red,
      ),
    ];
  });
}
export function cabSide(s: number) {
  const y = s * 1.33;
  return g3Part('cab-wall:' + s, [
    box(-1.96, y - 0.02, 1.47, 1.64, 0.04, 0.977, c.green),
    ...lowerWall(y),
    ...windows(s),
  ]);
}
function lowerWall(y: number) {
  return sidePrism(
    [
      [-1.96, 1.22],
      [-1.96, 1.47],
      [-0.94, 1.47],
      [-1.04, 1.45],
      [-1.34, 1.25],
      [-1.46, 1.22],
    ],
    y - 0.02,
    y + 0.02,
    c.green,
  );
}
function windows(s: number) {
  const y = s * 1.33;
  const panel = (x: number, w: number, z: number, h: number) =>
    box(x, y - 0.02, z, w, 0.04, h, c.green);
  return [
    panel(-1.96, 1.64, 3.092, 0.29),
    panel(-1.96, 0.29, 2.447, 0.645),
    panel(-1.24, 0.17, 2.447, 0.645),
    panel(-0.64, 0.32, 2.447, 0.645),
    ...cabWindow(-1.455, s, false, false, true, 0.43),
    ...cabWindow(-0.855, s, false, true, true, 0.43),
    ...cabWindow(0, s, true, true),
    box(-0.38, s * 1.302 - 0.044, 2.447, 0.06, 0.088, 0.806, c.green),
    tube(p(-1.98, y, 1.25), p(-1.98, y, 3.34), 0.021, c.greenLight),
    box(-1.7, y - 0.04, 2.424, 0.48, 0.08, 0.025, c.greenLight),
  ];
}
