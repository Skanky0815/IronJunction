import { P41, P42 } from '../shared/s3-geometry';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { lengthRevolve } from './g3-shapes';
import { line } from './s3-frame';
import { pump } from './s4-smokebox';

function domeTip(x: number) {
  return g3Part('dome-tip', [
    tube(point(x, 0, 3.94), point(x, 0, 4.105), 0.025, c.black),
    ...[4.005, 4.07].map((z) =>
      tube(point(x, 0, z), point(x, 0, z + 0.022), 0.049, c.brass),
    ),
  ]);
}
export function passengerBands() {
  return [0.57, 1.55, 2.77, 4.05, 5.34].flatMap((x) =>
    [-1, 1].flatMap((s) =>
      lengthRevolve(
        x + s * 0.033,
        0,
        2.26,
        [
          [-0.007, 0.727],
          [0.007, 0.727],
        ],
        c.lining,
      ),
    ),
  );
}
function wrapProfile(outer: number, drop: number) {
  return [
    [0.12, 1.503 - drop],
    [0.258, 1.47 - drop],
    [outer, 1.405 - drop / 2],
    [outer, 1.32],
    [outer - 0.045, 1.23],
    [outer, 1.14],
    [outer, 0.875],
  ];
}
function cylinderWrap(s: number, twin: boolean) {
  const outer = twin ? 0.354 : s > 0 ? 0.31 : 0.404;
  const profile = wrapProfile(outer, twin ? 1.59 - P41.runningBoardZ : 0);
  const at = (i: number, x: number, d = 0) =>
    point(x, s * (1.155 + profile[i][0] + d), profile[i][1]);
  return [
    ...profile
      .slice(1)
      .flatMap((_, i) => [
        surface(
          [at(i, 5.2), at(i, 5.975), at(i + 1, 5.975), at(i + 1, 5.2)],
          c.green,
        ),
        ...[5.24, 5.935].map((x) =>
          tube(at(i, x, 0.008), at(i + 1, x, 0.008), 0.009, c.lining),
        ),
      ]),
    ...[3, 5].map((i) =>
      tube(at(i, 5.24, 0.008), at(i, 5.935, 0.008), 0.009, c.lining),
    ),
    ...cylinderRings(s, outer),
    ...wrapEnds(s, profile),
  ];
}
function wrapEnds(s: number, profile: number[][]) {
  return [5.2, 5.975].map((x) =>
    surface(
      [
        point(x, s * 1.155, 1.503),
        ...profile.map(([width, z]) => point(x, s * (1.155 + width), z)),
        point(x, s * 1.155, 0.875),
      ],
      c.green,
    ),
  );
}
function cylinderRings(s: number, outer: number) {
  return [5.24, 5.935].flatMap((x) =>
    lengthRevolve(
      x,
      s * 1.155,
      0.875,
      [
        [-0.009, outer + 0.006],
        [0.009, outer + 0.006],
      ],
      c.lining,
    ),
  );
}
function leadingArch(s: number, x: number) {
  const arc = Array.from({ length: 13 }, (_, i) => {
    const a = 0.25 + i * 0.22;
    return [x + 0.578 * Math.cos(a), 0.5 + 0.578 * Math.sin(a)];
  });
  const at = (i: number, y: number) => point(arc[i][0], s * y, arc[i][1]);
  return [
    ...line(arc, s * 0.96, c.red, 0.023),
    ...arc
      .slice(1)
      .map((_, i) =>
        surface(
          [at(i, 0.6), at(i, 0.96), at(i + 1, 0.96), at(i + 1, 0.6)],
          c.red,
        ),
      ),
  ];
}

function jacket(s: number, twin: boolean) {
  const curve = [
    [0.714, 2.18],
    [0.793, 2.08],
    [0.96, 1.82],
    [1.21, twin ? P41.runningBoardZ : 1.59],
  ];
  const at = (i: number, x: number) => point(x, s * curve[i][0], curve[i][1]);
  const x = twin ? 5.94 : 5.64,
    w = twin ? 0.16 : 0.47;
  return curve
    .slice(1)
    .map((_, i) =>
      surface(
        [at(i, x - w), at(i, x + w), at(i + 1, x + w), at(i + 1, x - w)],
        c.green,
      ),
    );
}
function passengerPipes(s: number, twin: boolean) {
  const spec = twin ? P41 : P42;
  return g3Part('pipes:' + s, [
    ...leadingArch(s, spec.leading[1]),
    ...jacket(s, twin),
    ...(twin ? [] : cylinderWrap(s, false)),
    ...boilerLines(s, twin),
    ...sandPipe(s, spec.sand.x, twin ? P41.runningBoardZ : 1.59),
  ]);
}
function boilerLines(s: number, twin: boolean) {
  const y = s * 0.58;
  return [
    ...line(
      [
        [-0.32, 2.75],
        [4.86, 2.75],
        [5.19, 2.83],
        [6.29, 2.83],
      ],
      y,
      c.black,
      0.019,
    ),
    ...line(
      [
        [-0.32, 2.51],
        [3.82, 2.51],
        [4.8, 2.43],
        [5.27, 2.68],
        [6.29, 2.68],
      ],
      s * 0.708,
      c.black,
      0.022,
    ),
    ...railAndMounts(s, y, twin ? P41.runningBoardZ : 1.59),
  ];
}
function railAndMounts(s: number, y: number, deck: number) {
  return [
    ...line(
      [
        [-0.32, 1.98],
        [2.12, 1.98],
        [2.85, 1.78],
        [3.22, deck],
      ],
      s * 0.94,
      c.greenLight,
      0.041,
    ),
    tube(
      point(-0.32, s * 0.94, 1.98),
      point(-0.32, s * 0.62, 1.98),
      0.041,
      c.greenLight,
    ),
    tube(point(6.29, y, 2.83), point(6.29, s * 0.708, 2.68), 0.019, c.black),
    tube(
      point(6.29, s * 0.708, 2.68),
      point(6.29, s * 0.53, 2.68),
      0.022,
      c.black,
    ),
    ...railPosts(s, y),
  ];
}
function railPosts(s: number, y: number) {
  return [0.18, 1.45, 2.76, 4.14, 5.38, 6.29].map((x) =>
    tube(
      point(x, s * 0.41, 2.69),
      point(x, y, x > 5 ? 2.83 : 2.75),
      0.018,
      c.black,
    ),
  );
}
function sandPipe(s: number, x: number, deck: number) {
  return [
    tube(point(x, s * 0.3, 3.02), point(x, s * 0.73, 2.48), 0.02, c.black),
    tube(
      point(x, s * 0.73, 2.48),
      point(2.68, s * 0.82, deck - 0.01),
      0.02,
      c.black,
    ),
  ];
}
export function passengerFittings(twin = false) {
  return [
    domeTip(twin ? 3.61 : 3.78),
    {
      ...pump(),
      origin: twin ? point(0.52, 0, P41.runningBoardZ - 1.59) : point(),
    },
    g3Part('door-seat', [
      box(6.42, -0.68, 1.26, 0.105, 1.36, 0.65, c.black),
      tube(point(6.49, 0, 2.26), point(6.525, 0, 2.26), 0.695, c.black),
    ]),
    ...[-1, 1].flatMap((s) => [
      passengerPipes(s, twin),
      ...(twin
        ? [
            {
              ...g3Part('cylinder-wrap:' + s, cylinderWrap(s, twin)),
              origin: point(P41.leading[0] - 4.5, 0, 0),
            },
          ]
        : []),
    ]),
  ];
}
