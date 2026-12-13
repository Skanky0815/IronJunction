import { facet, pressed } from './pressed-steel';
import { point } from './modular/assembly';
import { box, surface } from './platform-primitives';

const rim = 0x803e32;
const steel = 0x984b3d;
const chalk = 0xe6d9c0;

function post(x: number, s: number, top: number) {
  return [
    box(x - 0.038, s * 1.478 - 0.032, 1.005, 0.076, 0.064, top - 1.005, rim),
    box(x - 0.049, s * 1.523 - 0.018, 1.005, 0.098, 0.036, top - 1.005, steel),
    ...Array.from({ length: 9 }, (_, i) =>
      rivet(x, s, 1.542, 1.26 + (i * (top - 1.3)) / 8),
    ),
  ];
}

function rivet(x: number, s: number, y: number, z: number) {
  const at = (dx: number, dz: number) => point(x + dx, s * y, z + dz);
  return facet(
    s,
    [at(-0.016, 0), at(0, -0.02), at(0.016, 0), at(0, 0.02)],
    0xc07b61,
  );
}

function chalkboard(s: number) {
  const at = (u: number, v: number) =>
    point(s * (-2.47 + u), s * 1.535, 1.355 + v);
  const line = (u: number, v: number, w: number, h: number) =>
    surface(
      [at(u, v), at(u + w, v), at(u + w, v + h), at(u, v + h)].reverse(),
      chalk,
    );
  return [
    surface(
      [
        at(-0.035, -0.025),
        at(1.125, -0.025),
        at(1.125, 0.245),
        at(-0.035, 0.245),
      ]
        .map((p) => point(p.x, s * 1.531, p.z))
        .reverse(),
      0x292a28,
    ),
    line(0.02, 0.012, 0.33, 0.012),
    line(0.02, 0.102, 0.33, 0.012),
    line(0.02, 0.19, 0.33, 0.012),
    ...[0.02, 0.16, 0.34].map((u) => line(u, 0.012, 0.012, 0.19)),
  ];
}

export function steelPanel(half: number, top: number, s: number, d: number) {
  const width = half - 0.76,
    x = d < 0 ? -half : 0.76;
  const lettering = d === -s;
  return [
    box(
      x,
      s * 1.426 - 0.02,
      1.22,
      width,
      0.04,
      top - 1.22,
      steel,
      'coachPaint',
    ),
    ...pressed(x + 0.07, s, 1.446, 1.315, width - 0.14, top - 1.405),
    ...(lettering ? chalkboard(s) : []),
    ...[x, x + width].flatMap((at) => post(at, s, top)),
    ...[1.22, top - 0.066].map((z) =>
      box(x, s * 1.474 - 0.035, z, width, 0.07, 0.066, rim),
    ),
    ...Array.from({ length: 13 }, (_, i) =>
      rivet(x + 0.1 + (i * (width - 0.2)) / 12, s, 1.51, 1.253),
    ),
  ];
}
