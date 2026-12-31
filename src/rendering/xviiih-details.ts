import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { windowReveal } from './bavarian-cab-window';
import { part, sides, line } from './s36-gear';
import { lining } from './itv-lining';
import { LOCO_PAINT as c } from './loco-paint';
const { green, black, greenLight } = c;
export function cabSide(s: number) {
  const y = 1.33 * s;
  return part('cab-side:' + s, [
    box(-2.6, y - 0.02, 1.589, 1.76, 0.04, 1.12, green),
    box(-2.6, y - 0.02, 2.7, 0.32, 0.04, 0.96, green),
    box(-1.38, y - 0.02, 2.7, 0.54, 0.04, 0.96, green),
    ...[-2.055, -1.605].flatMap((x) =>
      windowReveal((u, v, d) => p(x - s * u, y + s * d, 3.18 + v), {
        width: 0.173,
        height: 0.379,
        wallWidth: 0.225,
        wallHeight: 0.48,
        shape: 'rounded',
      }),
    ),
    ...lining(s, -2.56, 1.68, 1.629, 1.031, 1.355),
    tube(p(-2.61, y, 1.59), p(-2.61, y, 3.66), 0.022, black),
    tube(p(-3.09, y, 1.59), p(-3.09, y, 2.72), 0.024, black),
    box(-2.62, y - 0.043, 3.588, 1.81, 0.086, 0.084, green),
    tube(p(-2.6, y, 2.7), p(-0.84, y, 2.7), 0.027, green),
  ]);
}
export function cabEnd() {
  const edge = (i: number) => {
    const y = 1.34 * (i / 8 - 1);
    return p(-0.84, y, roofHeight(y));
  };
  return [
    part('cab-front', [
      box(-0.9, -1.34, 1.58, 0.06, 2.68, 1.12, green),
      box(-0.9, -0.74, 2.7, 0.06, 1.48, 0.96, green),
      ...sides.flatMap((s) =>
        windowReveal((u, v, d) => p(-0.84 + d, 1.04 * s + u, 3.18 + v), {
          width: 0.234,
          height: 0.404,
          wallWidth: 0.3,
          wallHeight: 0.48,
          shape: 'oval',
        }),
      ),
      surface(
        [
          p(-0.84, -1.34, 3.66),
          ...Array.from({ length: 17 }, (_, i) => edge(i)),
          p(-0.84, 1.34, 3.66),
        ].reverse(),
        green,
      ),
    ]),
    part('cab-roof', cabRoof()),
  ];
}
export function apron(s: number) {
  const at = (x: number, y: number, z: number) => p(x, s * y, z);
  const a = at(8.99, 1.405, 2.285),
    b = at(9.84, 1.405, 1.351);
  const edge = [a, b, at(9.84, 1.405, 1.27), at(8.99, 1.405, 2.204)];
  return [
    surface(
      [at(8.99, 0.85, 2.285), at(9.22, 0.85, 2.032), at(8.99, 0.85, 2.032)],
      black,
    ),
    surface([a, b, at(9.84, 0.85, 1.351), at(8.99, 0.85, 2.285)], black),
    surface(
      [
        at(9.22, 0.85, 2.032),
        at(9.84, 0.85, 1.351),
        at(9.84, 0, 1.351),
        at(9.22, 0, 2.032),
      ],
      black,
    ),
    box(8.96, s * 0.425 - 0.425, 1.29, 0.26, 0.85, 0.74, black),
    surface(s > 0 ? edge : edge.reverse(), black),
    surface(
      [at(8.99, 1.04, 2.21), at(9.82, 1.04, 1.31), at(8.99, 1.04, 1.31)],
      black,
    ),
    tube(at(9.27, 1.19, 1.96), at(9.48, 1.19, 1.73), 0.035, black),
    ...casing(s),
  ];
}
export function plumbing(s: number) {
  const at = (x: number, h: number) => p(x, 1.018 * s, h);
  return [
    ...line(
      [
        p(-0.84, 1.065 * s, 2.845),
        p(0.99, 1.045 * s, 2.845),
        at(1.47, 2.845),
        at(1.78, 3.02),
        at(6.32, 3.02),
        at(6.71, 2.776),
        at(8.75, 2.776),
      ],
      greenLight,
      0.022,
    ),
    ...line([at(-0.83, 3.413), at(8.98, 3.413)], greenLight, 0.025),
    ...[-0.58, 1.56, 3.29, 5.48, 6.97, 8.84].map((x) =>
      tube(p(x, s * 0.732, 3.413), at(x, 3.413), 0.024, black),
    ),
    ...lowerPipes(s),
  ];
}
export function bunkerSide(s: number) {
  const at = (x: number, h: number) => p(x, s * 1.136, h);
  const edge = [
    at(-8.57, 3.58),
    at(-4.81, 3.58),
    at(-4.4, 3.535),
    at(-4.07, 3.44),
    at(-3.74, 3.297),
  ];
  const wall = [at(-8.57, 2.89), ...edge, at(-3.74, 2.89)];
  return [
    surface(s > 0 ? wall : wall.reverse(), green),
    ...line(edge, green, 0.026),
    ...edge
      .slice(1)
      .map((v, i) =>
        surface(
          [
            edge[i],
            v,
            p(v.x, s * 1.07, v.z),
            p(edge[i].x, s * 1.07, edge[i].z),
          ],
          green,
        ),
      ),
  ];
}
function casing(s: number) {
  const at = (x: number, y: number, z: number) => p(x, s * y, z);
  return [
    ...line(
      [
        at(8.92, 0.81, 3.413),
        at(9.03, 0.984, 3.413),
        at(9.075, 1.025, 3.352),
        at(9.075, 1.025, 2.185),
      ],
      black,
      0.027,
    ),
    box(8.78, s * 0.819 - 0.072, 2.012, 0.21, 0.144, 0.271, black),
    box(7.43, s * 1.005 - 0.27, 1.69, 1.14, 0.54, 0.526, black),
    ...steamCover(s),
    box(7.79, s * 0.949 - 0.024, 3.034, 0.565, 0.048, 0.29, black),
  ];
}
function lowerPipes(s: number) {
  const at = (x: number, h: number) => p(x, 1.018 * s, h);
  return [
    ...line(
      [
        p(-0.8, 1.157 * s, 2.42),
        p(1.055, s * 1.126, 2.42),
        at(3.21, 2.42),
        at(3.46, 2.56),
        at(5.96, 2.56),
        at(6.24, 2.32),
      ],
      black,
      0.046,
    ),
    ...[0.04, 0.18].flatMap((z) =>
      line(
        [
          at(-1.68, 1.52 - z),
          at(-0.74, 1.52 - z),
          at(-0.23, 1.9 - z),
          at(0.91, 1.9 - z),
        ],
        c.red,
        0.028,
      ),
    ),
  ];
}

const roofHeight = (y: number) => 4.162 - 0.497 * (y / 1.416) ** 2;
function cabRoof() {
  const at = (i: number, x: number) => {
    const y = 1.416 * (i / 8 - 1);
    return p(x, y, roofHeight(y));
  };
  return [
    ...Array.from({ length: 16 }, (_, i) => [
      surface(
        [at(i, -3.44), at(i, -0.797), at(i + 1, -0.797), at(i + 1, -3.44)],
        c.roof,
      ),
      ...[-3.44, -0.797].map((x) => tube(at(i, x), at(i + 1, x), 0.026, black)),
    ]).flat(),
    ...sides.flatMap((s) => [
      box(-3.44, s * 1.398 - 0.026, 3.59, 2.646, 0.052, 0.09, black),
      tube(p(-3.44, s * 1.426, 3.67), p(-0.794, s * 1.426, 3.67), 0.024, black),
      box(-2.32, s * 0.64 - 0.198, 4.004, 0.747, 0.396, 0.161, c.roof),
      box(-2.35, s * 0.64 - 0.223, 4.165, 0.814, 0.446, 0.04, black),
    ]),
  ];
}
export function standingBoiler() {
  return part('standing-boiler', [
    ...standingShell(),
    ...sides.flatMap(standingSide),
    box(-1.154, -0.735, 1.588, 0.29, 1.47, 1.412, black),
    tube(p(-1.154, 0, 3), p(-0.87, 0, 3), 0.735, black),
  ]);
}

export function standingWidth(x: number, z: number) {
  return (
    0.991 - 0.022 * (x + 0.84) + 0.162 * Math.min(0.74, Math.max(0, 2.95 - z))
  );
}
function standingShell() {
  const profile = [
    [-0.84, 1.588],
    [-0.84, 2.95],
    [1.028, 2.95],
    [1.028, 2.21],
    [0.423, 1.312],
    [-0.84, 2.21],
  ];
  const face = (s: number) =>
    profile.map(([x, z]) => p(x, s * standingWidth(x, z), z));
  const a = face(1),
    b = face(-1);
  return [
    ...[
      [1, 2, 3, 5],
      [5, 3, 4, 0],
    ].flatMap((ids) => [
      surface(
        ids.map((i) => a[i]),
        green,
      ),
      surface(ids.map((i) => b[i]).reverse(), green),
    ]),
    ...[2, 3, 4].map((i) => {
      const j = i === 4 ? 0 : i + 1;
      return surface([b[i], b[j], a[j], a[i]], green);
    }),
  ];
}
function standingSide(s: number) {
  const at = (x: number, z: number) =>
    p(x, (standingWidth(x, z) + 0.019) * s, z);
  return [
    ...line(
      [at(-0.825, 1.602), at(0.457, 1.342), at(1.048, 2.224)],
      c.red,
      0.027,
    ),
    tube(at(0.974, 2.288), at(0.974, 2.948), 0.024, black),
    ...[0.22, 0.72].map((x) =>
      tube(at(x, 2.56), p(x, s * 0.89, 2.56), 0.047, black),
    ),
    ...line(
      [at(-0.815, 2.686), at(0.797, 2.686), at(0.894, 2.589), at(0.894, 2.281)],
      greenLight,
      0.022,
    ),
  ];
}

function steamCover(s: number) {
  const profile = [
    [0.54, 2.284],
    [1.19, 2.284],
    [0.872, 2.84],
    [0.54, 2.84],
  ];
  const end = (x: number) => profile.map(([y, z]) => p(x, s * y, z));
  const back = end(7.45),
    front = end(8.48);
  return [
    surface(s > 0 ? [...back].reverse() : back, black),
    surface(s > 0 ? front : [...front].reverse(), black),
    ...back.map((v, i) => {
      const j = (i + 1) % back.length;
      const face = [v, back[j], front[j], front[i]];
      return surface(s > 0 ? face : face.reverse(), black);
    }),
  ];
}
