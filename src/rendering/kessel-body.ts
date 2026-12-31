import { point, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

import { tankOffset, kesselFinish, saxonTank } from './kessel-plate';
const steel = 0x323535;
const sides = [-1, 1];
const axis = 2.39;
const radius = 1.04;
const part = (id: string, shapes: Part['shapes'], x = 0): Part => ({
  id: 'kessel:' + id,
  parent: 'kessel',
  origin: point(x),
  shapes,
});

function course(
  x: number,
  r: number,
  end: number,
  outer: number,
  color: number,
) {
  const at = (u: number, a: number, d: number) =>
    point(u, d * Math.cos(a), axis + d * Math.sin(a));
  return Array.from({ length: 32 }, (_, i) => {
    const a = (i * Math.PI) / 16,
      b = a + Math.PI / 16;
    const points = [at(x, a, r), at(x, b, r), at(end, b, outer)];
    if (outer) points.push(at(end, a, outer));
    return surface(
      end < x ? points.reverse() : points,
      color,
      'locomotivePaint',
    );
  });
}

function seam(x: number, color: number) {
  const at = (u: number, a: number) =>
    point(x + u, 1.055 * Math.cos(a), axis + 1.055 * Math.sin(a));
  return [
    ...course(x - 0.04, 1.051, x + 0.04, 1.051, color),
    ...Array.from({ length: 48 }, (_, i) => {
      const a = (i * Math.PI) / 24;
      return surface(
        [at(-0.019, a), at(0, a + 0.019), at(0.019, a), at(0, a - 0.019)],
        0x595950,
      );
    }),
  ];
}

function vessel(shell: number) {
  return [
    ...course(-3.42, radius, 3.42, radius, shell),
    ...sides.flatMap((s) => [
      ...course(s * 3.42, radius, s * 3.54, 0.96, shell),
      ...course(s * 3.54, 0.96, s * 3.64, 0.58, shell),
      ...course(s * 3.64, 0.58, s * 3.68, 0, shell),
      ...seam(s * 3.35, shell),
      ...seam(s * 1.07, shell),
    ]),
  ];
}

function saddle() {
  return [
    box(-0.15, -1.15, 1.19, 0.3, 2.3, 0.19, steel),
    ...sides.flatMap((s) => [
      box(-0.14, s * 0.61 - 0.16, 1.38, 0.28, 0.32, 0.24, 0x69543e, 'timber'),
      tube(point(0, s * 1.05, 1.32), point(0, s * 0.82, 1.83), 0.05, steel),
    ]),
  ];
}

function dome(shell: number) {
  const ring = (a: number, b: number, r: number, color: number) =>
    tube(point(0, 0, a), point(0, 0, b), r, color);
  return [
    ring(3.33, 3.46, 0.4, steel),
    ring(3.46, 3.77, 0.335, shell),
    ring(3.77, 3.83, 0.375, steel),
    ring(3.83, 3.865, 0.325, shell),
    box(-0.41, -0.038, 3.865, 0.82, 0.076, 0.05, steel),
    ...sides.map((s) =>
      box(s * 0.37 - 0.035, -0.05, 3.74, 0.07, 0.1, 0.19, steel),
    ),
    tube(point(0.62, 0, 3.4), point(0.62, 0, 3.58), 0.075, steel),
    tube(point(0.62, 0, 3.58), point(0.62, 0, 3.64), 0.106, 0x99392a),
  ];
}

function outlet() {
  return [
    tube(point(0, 0, 1.42), point(0, 0, 0.81), 0.079, steel),
    tube(point(0, -1.32, 0.81), point(0, 1.32, 0.81), 0.054, steel),
    ...sides.flatMap((s) => [
      tube(point(0, s * 1.25, 0.81), point(0, s * 1.36, 0.81), 0.09, 0x826b45),
      tube(point(0, s * 1.36, 0.81), point(0, s * 1.39, 0.81), 0.073, 0x34362f),
    ]),
  ];
}

function ladder(s: number) {
  const y = (z: number) => s * (1.26 - Math.max(0, z - 2.45) * 0.22);
  const rail = (x: number, z: number) => point(x, y(z), z);
  return [
    ...sides.flatMap((d) => {
      const x = d * 0.245;
      return [
        tube(rail(x, 0.7), rail(x, 2.45), 0.026, steel),
        tube(rail(x, 2.45), rail(x, 3.45), 0.026, steel),
        tube(rail(x, 1.13), point(x, s * 1.1, 1.13), 0.025, steel),
      ];
    }),
    ...Array.from({ length: 10 }, (_, i) => {
      const z = 0.78 + i * 0.29;
      return tube(rail(-0.245, z), rail(0.245, z), 0.02, steel);
    }),
  ];
}

function walk(s: number) {
  const y = s * 1.04;
  const post = (x: number) =>
    tube(point(x, y, 3.4), point(x, y, 4.18), 0.026, steel);
  return [
    ...[0.48, 0.71, 0.94].map((d) =>
      box(-0.96, s * d - 0.11, 3.37, 1.92, 0.22, 0.07, 0x846444, 'timber'),
    ),
    ...sides.flatMap((d) => {
      const x = d * 0.92;
      return [
        box(x - 0.04, Math.min(0, y), 3.29, 0.08, 1.07, 0.08, steel),
        tube(point(x, y, 3.32), point(x, s * 0.75, 3.04), 0.035, steel),
        post(x),
        tube(point(x, 0, 4.18), point(x, y, 4.18), 0.026, steel),
      ];
    }),
    post(-0.43),
    tube(point(-0.43, y, 4.18), point(0.92, y, 4.18), 0.026, steel),
  ];
}

function board(s: number, x: number, w: number, h: number) {
  const y = s * 1.19;
  return [
    ...sides.map((d) =>
      box(
        x + d * w * 0.36 - 0.025,
        s * 1.14 - 0.025,
        1.16,
        0.05,
        0.05,
        h,
        steel,
      ),
    ),
    box(x - w / 2, y - 0.025, 1.22, w, 0.05, h, 0x292c30),
  ];
}

function boards(s: number) {
  return [
    ...board(s, 2.19, 2.26, 0.74),
    ...board(s, -2.39, 1.93, 0.61),
    ...[2.89, 3.16].map((x) =>
      box(x, s * 1.22 - 0.006, 1.29, 0.016, 0.012, 0.59, 0xbab9af),
    ),
    ...Array.from({ length: 5 }, (_, i) =>
      box(
        2.89,
        s * 1.22 - 0.006,
        1.29 + i * 0.145,
        0.28,
        0.012,
        0.016,
        0xbab9af,
      ),
    ),
  ];
}

export function kesselBody(cab: boolean, number: string, model?: string) {
  const x = tankOffset(cab);
  const { color } = kesselFinish(cab, number, model);
  const tank = saxonTank(number, cab, model);
  return [
    part('shell', vessel(color), x),
    ...(tank
      ? [
          part(
            'bands',
            sides.flatMap((d) =>
              course(d * 2.25 - 0.045, 1.052, d * 2.25 + 0.045, 1.052, steel),
            ),
            x,
          ),
        ]
      : []),
    part('dome', dome(color), x),
    part('outlet', outlet(), x + 0.34),
    ...sides.flatMap((s) => [
      part('saddle:' + s, saddle(), s * 2.25),
      part('walk:' + s, walk(s), x),
      part('ladder:' + s, ladder(s), x - 0.675),
      ...(tank?.key === 'saxFeher' ? [] : [part('board:' + s, boards(s), x)]),
    ]),
  ];
}
