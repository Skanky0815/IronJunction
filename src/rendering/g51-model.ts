import { G51 as g, G54 } from '../shared/s1-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { axles } from './g3-wheels';
import { driverSprings, splasher } from './s1-frame';
import { ends } from './g3-frame';
import { ruhrBand } from './p1-lining';
import { flatRod } from './flat-rod';
import { sidePrism } from './g3-shapes';
import { compoundFrame } from './g54-gear';
const sides = [-1, 1];
function pilot(s: number) {
  const x = g.leading,
    y = s * 0.523;
  return [
    box(x - 0.17, y - 0.076, 0.34, 0.34, 0.152, 0.39, c.red),
    box(x - 0.38, y - 0.07, 0.68, 0.76, 0.14, 0.12, c.red),
    flatRod(point(x, y, 0.5), point(5.26, y, 0.83), 0.06, c.darkRed),
    box(5.46, y - 0.06, 0.77, g.front - 5.46, 0.12, 0.35, c.red),
    box(7.085, s * 0.788 - 0.045, 0.11, 0.09, 0.09, 0.86, c.red),
    box(7.085, s * 0.788 - 0.045, 0.92, 0.21, 0.09, 0.16, c.red),
    ...sidePrism(
      [
        [6.35, 1.19],
        [6.91, 1.19],
        [6.38, 1.305],
        [6.35, 1.305],
      ],
      y + 0.04,
      y - 0.04,
      c.black,
    ),
  ];
}
function runningSide(s: number) {
  const at = (x: number, z: number) => point(x, s * 0.925, z);
  return [
    box(g.joint, s * 0.55 - 0.06, 0.635, 5.48 - g.joint, 0.12, 0.545, c.red),
    ...walkway(s),
    ...driverSprings(s, g),
    ...pilot(s),
    ...g.drivers.flatMap((x) => [
      ...splasher(x, s, g),
      box(x + 0.694, s * 0.79 - 0.086, 0.525, 0.084, 0.172, 0.31, c.red),
      tube(at(x + 0.744, 0.33), at(x + 0.8, 1.18), 0.025, c.red),
    ]),
    tube(at(0.799, 0.33), at(4.799, 0.33), 0.023, c.red),
    box(3.545, s * 1.14 - 0.045, 0.55, 0.09, 0.09, 0.76, c.red),
    ...[0.552, 0.765].map((z) =>
      box(3.53, s * 1.14 - 0.055, z, 1.34, 0.11, 0.035, c.gearSteel),
    ),
  ];
}
function cylinder(s: number) {
  const at = (x: number) => point(x, s * 1.14, g.radius);
  return g3Part('cylinder:' + s, [
    tube(at(4.85), at(5.73), 0.436, c.green),
    ...[4.861, 5.67].flatMap((x) => ruhrBand(at, x, 0.446)),
    box(4.88, s * 1.14 - 0.25, 0.944, 0.82, 0.5, 0.246, c.green),
    tube(at(4.79), at(4.85), 0.32, c.black),
    tube(at(5.73), at(5.81), 0.335, c.black),
    tube(at(5.81), at(5.91), 0.102, c.black),
    tube(at(5.91), at(6.39), 0.041, c.gearSteel),
    tube(at(5.44), { ...g.cylinder, y: s * 1.14 }, 0.032, c.brass),
  ]);
}
export function goodsFrame(gear = g) {
  if (gear === G54)
    return [
      ...compoundFrame(),
      g3Part(
        'running-board',
        sides.flatMap((s) => walkway(s, highDeck)),
      ),
    ];
  return [
    g3Part('frame', [
      ...axles(g.drivers, g.radius),
      ...axles([g.leading], g.leadingRadius),
      ...sides.flatMap(runningSide),
      box(g.joint, -0.498, 0.855, 1.39, 0.996, 0.325, c.darkRed),
      box(4.86, -0.64, 0.88, 0.84, 1.28, 0.303, c.red),
      box(5.48, -0.77, 1.125, 0.89, 1.54, 0.06, c.black),
      box(6.35, -0.515, 1.126, g.front - 6.43, 1.03, 0.064, c.black),
      box(6.15, -0.55, 1.19, 0.25, 1.1, 0.1, c.black),
    ]),
    ...sides.map(cylinder),
    ...ends(1, g.front),
    ...ends(-1, g.rear, 0.65),
  ];
}

export const cabDeck = [
  [g.joint, 1.16],
  [-0.83, 1.16],
  [-0.75, 1.169],
  [-0.68, 1.194],
  [-0.52, 1.287],
  [-0.45, 1.313],
  [-0.38, 1.32],
];
const deck = [
  ...cabDeck,
  [4.52, 1.32],
  [4.57, 1.31],
  [4.61, 1.277],
  [4.65, 1.224],
  [4.69, 1.197],
  [4.74, 1.19],
  [g.front - 0.08, 1.19],
];

const highDeck = [
  [G54.joint, 1.16],
  ...cabDeck.slice(1),
  [0.446 + G54.cabShift, 1.32],
  [1.47, 1.32],
  [1.51, 1.36],
  [1.51, 1.52],
  [1.56, G54.middleDeck],
  [4.24, G54.middleDeck],
  [4.3, 1.58],
  [4.37, 1.68],
  [6.58, 1.68],
  [6.58, 1.43],
  [6.63, 1.39],
  [6.75, 1.39],
  [6.75, 1.23],
  [6.79, 1.19],
  [G54.front - 0.01, 1.19],
];
function lowerEdge(path: number[][], i: number, s: number) {
  const [x, z] = path[i];
  const next = path[i + 1],
    prev = path[i - 1];
  const dx =
    next?.[0] === x
      ? Math.sign(next[1] - z)
      : prev?.[0] === x
        ? Math.sign(z - prev[1])
        : 0;
  return point(x + dx * 0.058, s * 1.367, z - 0.058);
}
function insideWidth(i: number, path: number[][]) {
  const start = path === highDeck ? cabDeck.length : cabDeck.length - 1;
  if (i < start) return 1.304;
  if (i === start) return 0.604;
  return path === highDeck && path[i][1] === G54.middleDeck ? 0.48 : 0.515;
}
function walkway(s: number, path = deck) {
  const at = (i: number, y: number) => point(path[i][0], s * y, path[i][1]);
  const face = (points: ReturnType<typeof point>[], color: number) =>
    surface(s > 0 ? points : points.reverse(), color);
  return [
    ...path.slice(1).flatMap((_, i) => {
      const j = i + 1;
      const inside = insideWidth(i, path);
      return [
        face(
          [at(i, 1.367), at(i, inside), at(j, inside), at(j, 1.367)],
          c.black,
        ),
        face(
          [
            at(i, 1.367),
            at(j, 1.367),
            lowerEdge(path, j, s),
            lowerEdge(path, i, s),
          ],
          c.red,
        ),
      ];
    }),
    ...supports(s, path),
  ];
}
function supports(s: number, path: number[][]) {
  return [
    ...(path === deck
      ? [box(4.76, s * 1.08 - 0.238, 1.19, 1.14, 0.476, 0.13, c.black)]
      : [box(4.5, s * 1.14 - 0.23, 1.407, 0.82, 0.46, 0.222, c.black)]),
  ];
}
