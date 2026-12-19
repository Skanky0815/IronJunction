import { otDimensions as g } from './ot-geometry';
import { point, type Part, type Vec3 } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { rectangularHeap, rockOf } from './bulk-surface';
import { bulkLoadOf, heapSurface, BED_DEPTH } from './cargo-bed';

export const ends = [-1, 1];
const red = 0xae5238,
  rim = 0x773428,
  light = 0xb45d43,
  iron = 0x343737;
export const part = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({
  id: 'ot:' + id,
  parent: 'ot',
  origin,
  shapes,
});

function wall(s: number, end: boolean) {
  const { lengthAt, widthAt, floor, rise } = g;
  const at = (d: number, t: number, inset: number) => {
    const x = lengthAt(t) - inset,
      y = widthAt(t) - inset;
    return point(
      end ? s * x : -s * d * x,
      end ? s * d * y : s * y,
      floor + rise * t,
    );
  };
  const sheet = (inset: number) => [
    at(-1, 0, inset),
    at(1, 0, inset),
    at(1, 1, inset),
    at(-1, 1, inset),
  ];
  return [
    surface(sheet(0), red, 'coachPaint'),
    surface(sheet(0.046).reverse(), 0x808689, 'coachPaint'),
    surface(
      [at(-1, 1, -0.05), at(1, 1, -0.05), at(1, 1, 0.046), at(-1, 1, 0.046)],
      light,
    ),
    tube(at(-1, 1, -0.025), at(1, 1, -0.025), 0.041, rim),
  ];
}

function strap(at: (t: number, offset: number, depth: number) => Vec3) {
  const a = at(0, 0, 0.035),
    b = at(1, 0, 0.035);
  return [
    tube(a, b, 0.043, rim),
    ...Array.from({ length: 14 }, (_, i) => {
      const t = (i + 0.5) / 14;
      return surface(
        [
          at(t - 0.009, 0, 0.084),
          at(t, -0.021, 0.084),
          at(t + 0.009, 0, 0.084),
          at(t, 0.021, 0.084),
        ],
        0xd58b68,
      );
    }),
  ];
}

function wallPatch(at: (x: number, t: number, d: number) => Vec3) {
  return (
    x: number,
    t: number,
    w: number,
    h: number,
    c: number,
    d = 0.012,
  ) => ({
    ...surface(
      [at(x, t, d), at(x, t + h, d), at(x + w, t + h, d), at(x + w, t, d)],
      c,
    ),
    portraitOffset: g.widthAt(0.5) - g.widthAt(t + h / 2),
  });
}

function side(s: number) {
  const { widthAt, floor, rise, post } = g;
  const at = (x: number, t: number, d = 0.01) =>
    point(s * x, s * (widthAt(t) + d), floor + t * rise);
  const patch = wallPatch(at);
  return [
    ...wall(s, false),
    ...ends.flatMap((d) => strap((t, u, depth) => at(d * post + u, t, depth))),
    ...labels(patch),
    ...door(at),
    ...latch(at),
  ];
}
function labels(patch: ReturnType<typeof wallPatch>) {
  const x = -g.baseX + 0.08;
  return [
    patch(x, 0.045, 0.86, 0.22, 0x282929),
    ...[0, 1, 2, 3].flatMap((i) => [
      patch(x + 0.11, 0.067 + i * 0.049, 0.39, 0.007, 0xded8c8, 0.019),
      patch(x + 0.11 + i * 0.125, 0.067, 0.015, 0.15, 0xded8c8, 0.019),
    ]),
    patch(g.post + 0.41, 0.59, 0.89, 0.123, 0xe4d8c3),
    ...[0, 1, 2].map((i) =>
      patch(g.post + 0.48, 0.61 + i * 0.036, 0.72 - i * 0.1, 0.015, iron, 0.02),
    ),
  ];
}
function door(at: (x: number, t: number, d?: number) => Vec3) {
  const w = g.post - 0.055;
  return [
    ...ends.flatMap((d) => [
      tube(at(d * w, 0.07), at(d * w, 0.58), 0.028, rim),
      tube(
        at(-w, d > 0 ? 0.58 : 0.07),
        at(w, d > 0 ? 0.58 : 0.07),
        0.027,
        light,
      ),
    ]),
  ];
}

function latch(at: (x: number, t: number, d?: number) => Vec3) {
  const w = g.post;
  return [
    tube(at(-w, 0.96, 0.09), at(0, 0.96, 0.09), 0.023, iron),
    tube(at(0, 0.96, 0.09), at(0, 0.08, 0.09), 0.019, iron),
    tube(at(-w + 0.05, 0.14, 0.06), at(0, 0.14, 0.09), 0.023, iron),
    ...[0.14, 0.58, 0.96].map((t) =>
      tube(at(0, t), at(0, t, 0.12), 0.04, light),
    ),
  ];
}

function head(s: number) {
  const { lengthAt, floor, rise, baseX, baseY, rimX, rimY, top } = g;
  return [
    ...wall(s, true),
    ...strap((t, u, depth) =>
      point(s * (lengthAt(t) + depth), s * u, floor + t * rise),
    ),
    ...ends.map((d) =>
      tube(
        point(s * baseX, d * baseY, floor),
        point(s * rimX, d * rimY, top),
        0.039,
        rim,
      ),
    ),
  ];
}

function flap(x: number, i: number, angle: number) {
  const { pitch, floor, baseY } = g;
  const at = (u: number, y: number, h = 0) =>
    point(
      u * Math.cos(angle) + h * Math.sin(angle),
      y,
      h * Math.cos(angle) - u * Math.sin(angle),
    );
  const panel = (a: number, b: number, h: number, c: number) =>
    surface(
      [at(a, -baseY, h), at(b, -baseY, h), at(b, baseY, h), at(a, baseY, h)],
      c,
      'coachPaint',
    );
  return part(
    'flap:' + i,
    [
      panel(0, pitch, 0, 0x424649),
      panel(0.035, pitch - 0.03, 0.01, 0x66696a),
      ...[1, 2, 3, 4, 5].map((j) =>
        panel((j * pitch) / 6, (j * pitch) / 6 + 0.025, 0.019, 0x494e50),
      ),
      tube(at(0, -0.66), at(0, 0.66), 0.04, iron),
    ],
    point(x, 0, floor),
  );
}

function actuator(s: number, angle: number) {
  const { floor, flapXs } = g;
  const axle = (x: number) => point(x, s * 0.645, floor);
  const crank = (x: number) =>
    point(
      x - 0.21 * Math.sin(angle),
      s * 0.645,
      floor - 0.21 * Math.cos(angle),
    );
  return part('drive:' + s, [
    ...flapXs.map((x) => tube(axle(x), crank(x), 0.035, iron)),
    tube(crank(flapXs[0]), crank(flapXs[3]), 0.031, iron),
    tube(axle(0), point(0, s * 1.26, floor), 0.045, iron),
    tube(
      point(0, s * 1.26, floor),
      point(0.58 * Math.cos(angle), s * 1.26, floor - 0.58 * Math.sin(angle)),
      0.032,
      iron,
    ),
  ]);
}

export function hopper(open: number) {
  const angle = open * 1.19;
  return [
    ...ends.flatMap((s) => [
      part('side:' + s, side(s)),
      part('head:' + s, head(s)),
      actuator(s, angle),
    ]),
    ...g.flapXs.map((x, i) => flap(x, i, angle)),
  ];
}

export function otLoad(fill: number, cargo: string) {
  const { lengthAt, widthAt, floor, rise } = g;
  const load = bulkLoadOf(cargo);
  if (!load || !fill) return [];

  const t = 0.94 * fill,
    x = lengthAt(t) - 0.045,
    y = widthAt(t) - 0.045,
    z = floor + rise * t;
  const rock = rockOf(load);
  if (!rock) return mineralSurface(x, y, z, load);
  return [
    part(
      'load',
      rectangularHeap(
        rock,
        2 * x,
        2 * y,
        (u, v) => {
          const a = 2 * u - 1,
            b = 2 * v - 1;
          const h = 0.37 * fill * (1 - a * a) * (1 - b * b);
          return point(x * a, y * b, z + h);
        },
        z - 0.025,
        fill,
      ),
    ),
  ];
}

function mineralSurface(x: number, y: number, z: number, load: string) {
  return [
    part(
      'load',
      heapSurface(
        {
          halfLength: x,
          halfWidth: y,
          floor: z - BED_DEPTH - 0.02,
          heapBase: z,
          clamp: { x, y },
        },
        load === 'ore' ? 0x4e3d38 : 0xb9b6a8,
        load,
      ),
    ),
  ];
}
