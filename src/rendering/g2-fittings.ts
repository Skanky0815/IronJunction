import { G2 as g } from '../shared/s1-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { uprightRevolve } from './g3-shapes';

function apron(s: number) {
  const corner = (x: number, y: number, z: number) => point(x, s * y, z);
  const section = (x: number) => [
    corner(x, 0.55, 1.22),
    corner(x, 1.13, 1.22),
    corner(x, 0.78, 1.96),
    corner(x, 0.55, 1.96),
  ];
  const front = section(6.23),
    rear = section(5.64);
  if (s < 0) {
    front.reverse();
    rear.reverse();
  }
  return [
    surface(front, c.black),
    surface([...rear].reverse(), c.black),
    ...rear.map((p, i) => {
      const j = (i + 1) % rear.length;
      return surface([p, rear[j], front[j], front[i]], c.black);
    }),
    box(5.59, s * 1.14 - 0.18, 1.21, 0.68, 0.36, 0.021, c.black),
  ];
}

function marschChimney() {
  return g3Part(
    'chimney',
    uprightRevolve(
      g.chimney.x,
      0,
      [
        [2.61, 0.35],
        [2.76, 0.28],
        [2.94, 0.19],
        [2.98, 0.215],
        [3.02, 0.19],
        [4.1, 0.27],
        [4.1, 0.295],
        [g.chimney.z, 0.295],
        [g.chimney.z, 0.23],
        [4, 0.23],
      ],
      c.black,
    ),
  );
}

export function marschTop() {
  return [
    marschChimney(),
    g3Part(
      'steam-dome',
      uprightRevolve(
        2.42,
        0,
        [
          [2.54, 0.49],
          [2.69, 0.42],
          [3.21, 0.42],
          [3.29, 0.39],
          [3.36, 0.31],
          [3.37, 0.04],
          [3.45, 0.04],
        ],
        c.green,
      ),
    ),
    g3Part('cylinder-aprons', [-1, 1].flatMap(apron)),
  ];
}

export function marschPipes(s: number) {
  const p = (x: number, z: number, y = 0.735) => point(x, s * y, z);
  const rail = (x: number) => p(x, 2.52, 0.545);
  const x = g.sand.x;
  return [
    tube(rail(0.44), rail(5.47), 0.022, c.green),
    ...[0.61, 2.21, 3.98, 5.32].map((a) =>
      tube(p(a, 2.52, 0.4), rail(a), 0.022, c.green),
    ),
    tube(p(0.44, 2.14), p(4.49, 1.78), 0.036, c.green),
    tube(p(4.49, 1.78), p(4.49, 1.36), 0.032, c.green),
    tube(p(0.44, 1.86), p(2.18, 1.97), 0.021, c.greenLight),
    tube(p(2.18, 1.97), p(2.42, 2.18), 0.021, c.greenLight),
    tube(p(2.42, 2.18), p(2.42, 2.81, 0.39), 0.021, c.greenLight),
    tube(p(x, 2.81, 0.31), p(x, 2.39), 0.025, c.green),
    tube(p(x, 2.39), p(x, 1.36), 0.025, c.green),
    tube(p(x, 1.36), p(x + 0.08, 0.17), 0.025, c.red),
    ...[0.62, 0.84, 1.06, 1.28, 1.5, 1.72].map((a) =>
      tube(p(a, 2.25, 0.55), p(a, 2.25, 0.645), 0.045, c.greenLight),
    ),
  ];
}
