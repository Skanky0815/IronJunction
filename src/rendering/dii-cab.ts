import { DII as g } from '../shared/dii-geometry';
import { point as p } from './modular/assembly';
import { part, sides } from './r33-gear';
import { box, surface, tube } from './platform-primitives';
import { windowReveal } from './bavarian-cab-window';
import { BAVARIAN_LOCO_PAINT as c } from './bavarian-loco-paint';
const { black, green, iron } = c;
function arch() {
  const x = -2.998,
    y = 1.298,
    z = 3.082,
    r = 0.228;
  const rim = Array.from({ length: 13 }, (_, i) =>
    p(
      x + r * Math.cos((i * Math.PI) / 12),
      y,
      z + r * Math.sin((i * Math.PI) / 12),
    ),
  );
  const outline = [p(x + r, y, 2.526), ...rim, p(x - r, y, 2.526)];
  return [
    ...rim.slice(1).map((b, i) => {
      const a = rim[i];
      return surface([a, b, p(b.x, y, 3.407), p(a.x, y, 3.407)], green);
    }),
    ...outline.slice(1).map((b, i) => tube(outline[i], b, 0.021, black)),
    {
      ...surface(outline.slice().reverse(), c.glass, 'windowGlass'),
      alpha: 0.29,
    },
    box(-3.263, 1.26, 2.52, 0.038, 0.076, 0.89, green),
    box(-2.77, 1.26, 2.52, 1.09, 0.076, 0.89, green),
    tube(p(-3.25, 1.348, 2.516), p(-2.74, 1.348, 2.516), 0.022, black),
  ];
}
function side(s: number) {
  const y = 1.298 * s;
  return part('cab:side:' + s, [
    box(-3.27, y - 0.04, 1.437, 1.59, 0.08, 1.09, green),
    ...(s > 0
      ? arch()
      : [box(-3.27, y - 0.04, 2.526, 1.59, 0.08, 0.884, green)]),
    box(-3.92, y - 0.04, 1.437, 0.111, 0.08, 1.97, green),
    box(-3.85, y - 0.041, 3.308, 0.604, 0.082, 0.102, green),
    ...entryCorners(y),
    box(-3.94, y - 0.052, 3.389, 2.28, 0.104, 0.057, black),
    ...[-3.866, -3.265].flatMap((x) => [
      tube(p(x, s * 1.387, 1.305), p(x, s * 1.387, 2.56), 0.021, c.steel),
      ...[1.37, 2.53].map((h) =>
        tube(p(x, y, h), p(x, s * 1.39, h), 0.023, black),
      ),
    ]),
    tube(p(-3.09, s * 1.344, 1.44), p(-3.09, s * 1.344, 2.5), 0.016, iron),
  ]);
}
function entryCorners(y: number) {
  return sides.flatMap((k) => {
    const x = k > 0 ? -3.27 : -3.809;
    const edge = (i: number) =>
      p(
        x - k * 0.094 * (1 - Math.cos((i * Math.PI) / 12)),
        y,
        3.2 + 0.11 * Math.sin((i * Math.PI) / 12),
      );
    return Array.from({ length: 6 }, (_, i) =>
      surface([p(x, y, 3.31), edge(i), edge(i + 1)], green),
    );
  });
}
function entry(s: number, open: number) {
  return {
    ...part(
      'entry-door:' + s,
      [
        box(0, -0.038, 0, 0.535, 0.076, 1.008, green),
        box(0, -0.048, 1.008, 0.535, 0.096, 0.033, black),
        tube(
          p(0.403, s * 0.064, 0.912),
          p(0.495, s * 0.064, 0.912),
          0.017,
          iron,
        ),
      ],
      g.door(s),
    ),
    yaw: (-s * open * Math.PI) / 2,
  };
}
function end(s: number) {
  const x = s > 0 ? -1.72 : -3.86;
  return part('cab:end:' + s, [
    box(x - 0.04, -1.27, 1.437, 0.08, 2.54, 1.089, green),
    box(x - 0.04, -0.54, 2.526, 0.08, 1.08, 0.884, green),
    ...sides.flatMap((k) =>
      windowReveal((u, v, d) => p(x + s * d, k * 0.905 + s * u, 2.968 + v), {
        width: 0.195,
        height: 0.277,
        wallWidth: 0.366,
        wallHeight: 0.443,
        shape: 'oval',
      }),
    ),
    ...(s < 0
      ? sides.map((k) =>
          box(-4.128, k * 0.95 - 0.106, 1.602, 0.245, 0.212, 0.048, black),
        )
      : []),
  ]);
}
function roof() {
  const at = (x: number, y: number) => p(x, y, 3.721 - 0.148 * y * y);
  return part('roof', [
    ...Array.from({ length: 16 }, (_, i) => {
      const a = (i - 8) * 0.176,
        b = a + 0.176;
      return [
        surface(
          [at(-4, a), at(-1.593, a), at(-1.593, b), at(-4, b)],
          black,
          'cabMetal',
        ),
        ...[-3.86, -1.72].map((x) =>
          surface([at(x, a), at(x, b), p(x, b, 3.406), p(x, a, 3.406)], green),
        ),
        ...[-4, -1.593].map((x) => tube(at(x, a), at(x, b), 0.022, black)),
      ];
    }).flat(),
    ...sides.map((s) =>
      tube(at(-4, s * 1.4), at(-1.593, s * 1.4), 0.035, black),
    ),
    tube(p(-2.68, 0, 3.7), p(-2.68, 0, 3.98), 0.067, c.gold),
    tube(p(-2.68, 0, 3.77), p(-2.68, 0, 3.811), 0.099, iron),
    tube(p(-2.68, 0, 3.948), p(-2.68, 0, 3.99), 0.085, c.gold),
  ]);
}
export function diiCab(open: boolean, entryAmount: number) {
  return [
    ...sides.flatMap((s) => [side(s), entry(s, entryAmount), end(s)]),
    part('cab:floor', [
      box(-3.86, -1.25, 1.437, 2.14, 2.5, 0.048, c.wood, 'cabWood'),
    ]),
    part('cab:backhead', [
      tube(p(-1.742, 0, 2.36), p(-2.12, 0, 2.36), 0.62, black),
      box(-2.12, -0.593, 1.48, 0.37, 1.186, 0.88, black),
      ...sides.map((s) =>
        tube(
          p(-2.12, s * 0.29, 2.63),
          p(-2.17, s * 0.29, 2.63),
          0.087,
          c.gauge,
        ),
      ),
    ]),
    ...(open ? [] : [roof()]),
  ];
}
