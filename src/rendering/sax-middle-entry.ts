import { sax959, saxSigns } from '../shared/sax-express';
import { door } from './express-coach-entrances';
import { expressPart, EXPRESS as E } from './express-coach-spec';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { lining } from './coach-lining';
import { expressWindow } from './express-coach-windows';
const gold = 0xd0a76a,
  trim = 0x502e20;
const sides = [-1, 1];
export function middleEntry(brown: number) {
  return sides.flatMap((s) => [
    {
      ...door('ab4u', 1, s),
      id: 'express:entry-door:middle:' + s,
      origin: point(0.34, s * 0.97),
    },
    expressPart('middle-steps:' + s, steps(s, brown)),
  ]);
}
function steps(s: number, brown: number) {
  return [
    ...treads(s),
    ...sides.flatMap((d) => [
      box(d * 0.61 - 0.045, s * 1.18 - 0.27, 1.3, 0.09, 0.54, 2.1, brown),
      box(d * 0.45 - 0.11, s * 0.97 - 0.04, 1.3, 0.22, 0.08, 2.1, brown),
      tube(
        point(d * 0.48, s * 1.46, 0.55),
        point(d * 0.48, s * 1.22, 1.28),
        0.028,
        E.black,
      ),
      tube(
        point(d * 0.59, s * 1.47, 1.42),
        point(d * 0.59, s * 1.47, 2.2),
        0.022,
        0xb7a27a,
      ),
    ]),
    box(-0.65, s * 1.18 - 0.27, 3.35, 1.3, 0.54, 0.08, brown),
  ];
}
export function middleWall(s: number, end: number, brown: number) {
  const left = [-7.57, -6, -4, -2, -1.13].map((x, i) => ({
    x,
    w: i === 0 || i === 4 ? 0.57 : 0.93,
  }));
  const right = sax959.centers
    .slice(3)
    .flatMap((x) => sides.map((d) => ({ x: x + d * 0.39, w: 0.68 })));
  return [
    ...section(s, -end, -0.65, left, brown),
    ...section(s, 0.65, end, right, brown),
    box(
      saxSigns.sax959.plate - 0.19,
      s * 1.48 - 0.02,
      3.143,
      0.38,
      0.04,
      0.184,
      0xe5dfc7,
    ),
  ];
}
function section(
  s: number,
  a: number,
  b: number,
  panes: { x: number; w: number }[],
  brown: number,
) {
  const panel = wallPanel(s, brown);
  let edge = a;
  const windows = panes.flatMap(({ x, w }) => {
    const post = panel(edge, x - w / 2, 2.18, 0.93);
    edge = x + w / 2;
    return [
      post,
      ...expressWindow(x, w, s, x === -7.57, E.halfWidth - 0.045),
      ...[3.16, 3.22, 3.28].map((z) =>
        lining(s * 1.457, x - w / 2, z, w, 0.031, trim),
      ),
    ];
  });
  return [
    panel(a, b, 1.3, 0.88),
    panel(a, b, 3.11, 0.32),
    ...windows,
    panel(edge, b, 2.18, 0.93),
    ...trimSection(s, a, b),
  ];
}

function treads(s: number) {
  return [0, 1, 2].map((i) =>
    box(
      -0.56,
      s * (1.46 - i * 0.12) - 0.125,
      0.55 + i * 0.25,
      1.12,
      0.25,
      0.055,
      E.black,
    ),
  );
}
function wallPanel(s: number, brown: number) {
  const y = s * E.halfWidth;
  return (start: number, end: number, z: number, h: number) =>
    box(
      start,
      y - (s > 0 ? 0.085 : 0),
      z,
      end - start,
      0.085,
      h,
      brown,
      'coachPaint',
    );
}
function trimSection(s: number, a: number, b: number) {
  const y = s * E.halfWidth;
  return [
    ...[1.36, 2.13, 3.36].map((z) =>
      box(a, y - 0.018, z, b - a, 0.036, 0.04, trim),
    ),
    ...[1.42, 2.08, 3.32].map((z) =>
      lining(s * 1.459, a + 0.04, z, b - a - 0.08, 0.014, gold),
    ),
    ...[
      a + 0.04,
      ...(a < 0 ? [-7, -5, -3] : [2.475, 4.265, 6.055]),
      b - 0.054,
    ].map((x) => lining(s * 1.459, x, 1.42, 0.014, 1.9, gold)),
  ];
}
