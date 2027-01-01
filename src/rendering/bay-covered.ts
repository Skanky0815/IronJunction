import { bayCoveredSize, type BayCovered } from '../shared/bay-covered';
import { cabStairStand } from '../shared/wagon-stairs';
import {
  point as p,
  placeAssembly,
  type Part,
  type Vec3,
} from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { endFittings } from './goods-wagon-frame';
import { wagonStepAnchor } from './goods-wagon-steps';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { g10BrakeCab } from './g10-brake-cab';
import { churn } from './cold-freight';
import type { WagonPlate } from './goods-wagon-plates';

const sides = [-1, 1],
  half = bayCoveredSize.length / 2,
  beam = half - 0.65;
const iron = 0x323631,
  roof = 0x726f64;
const end = (t: BayCovered) => (t.cab ? 3.04 : 4.09);
const paint = (t: BayCovered) => (t.cab ? 0x90483b : 0xfffaeb);
const texture = (t: BayCovered) => (t.cab ? 'wagonWood' : 'wagonWhite');
const trim = (t: BayCovered) => (t.cab ? 0x452e24 : 0xa69e89);
const part = (id: string, shapes: Part['shapes'], origin = p()): Part => ({
  id: 'nm:bay-' + id,
  parent: 'nm',
  origin,
  shapes,
});
const lamp = (t: BayCovered, e: number, s: number) =>
  p(e < 0 ? -3.96 : end(t) - 0.13, s * 1.48, 3.38);

export function bayCoveredAnchors(t: BayCovered) {
  const a: Record<string, Vec3> = { cargo: p(-0.4, 0, 1.3) };
  for (const e of sides) {
    const x = e * beam,
      axle = (e * bayCoveredSize.axleBase) / 2;
    a['coupling:' + e] = p(x + e * 0.45, 0, 1.04);
    a['couplingTrigger:' + e] = p(e * half, 0, 1.04);
    a['shunter:' + e] =
      t.cab && e > 0 ? cabStairStand(1, beam) : wagonStepAnchor(e, x);
    a['tail:round:' + e] = p(x + e * 0.53, -e * 0.875, 1.1);
    const i = e < 0 ? 0 : 1;
    a['axle:' + i] = p(axle, 0, 0.5);
    for (const s of sides) {
      a['buffer:' + e + ':' + s] = p(e * half, s * 0.875, 1.04);
      a['wheel:' + i + ':' + s] = p(axle, s * 0.75);
      a['tail:' + e + ':' + s] = lamp(t, e, s);
    }
    t.doors.forEach((d, i) => {
      a['load:' + e + ':' + i] = p(d, e * 1.34, 1.3);
      a['work:' + e + ':' + i] = p(d, e * 2.08);
    });
  }
  return a;
}
function frame(t: BayCovered) {
  return part('frame', [
    ...sides.map((s) =>
      box(-beam, s * 1.16 - 0.07, 0.94, 2 * beam, 0.14, 0.26, iron, 'iron'),
    ),
    ...[-3.97, -2.25, 0, 2.25, 3.97].map((x) =>
      box(x - 0.055, -1.23, 1, 0.11, 2.46, 0.2, iron),
    ),
    ...sides.flatMap((e) =>
      sides.map((s) =>
        tube(
          p(e * 2.25, s * 1.14, 0.95),
          p(e * 0.54, s * 1.14, 0.69),
          0.025,
          iron,
        ),
      ),
    ),
    ...sides.map((s) =>
      tube(p(-0.54, s * 1.14, 0.69), p(0.54, s * 1.14, 0.69), 0.025, iron),
    ),
    tube(p(-0.84, 0.47, 0.81), p(0.44, 0.47, 0.81), 0.174, iron),
    tube(p(-3.85, -0.36, 0.79), p(3.85, -0.36, 0.79), 0.033, iron),
    box(-4.01, -1.3, 1.2, end(t) + 3.93, 2.6, 0.1, 0x89715c, 'timber'),
  ]);
}
function fittings(t: BayCovered, e: number) {
  return part(
    'end:' + e,
    endFittings(e, t.cab && e > 0, true, { x: -e * 0.1, y: 1.33 }),
    p(e * beam),
  );
}
function board(t: BayCovered, s: number) {
  const spans = t.cab ? [[-4, 8]] : t.doors.map((x) => [x - 0.78, 1.56]);
  return part('board:' + s, [
    ...spans.flatMap(([x, l]) => [
      box(x, s * 1.4 - 0.13, 0.74, l, 0.26, 0.06, 0x635444, 'timber'),
      ...Array.from(
        { length: t.cab ? 6 : 2 },
        (_, i) => x + 0.16 + (i * (l - 0.32)) / (t.cab ? 5 : 1),
      ).map((at) =>
        tube(p(at, s * 1.16, 1.06), p(at, s * 1.4, 0.73), 0.032, iron),
      ),
    ]),
    ...sides.map((e) => {
      const h = lamp(t, e, s);
      return tube(p(h.x, s * 1.34, 3.07), h, 0.031, iron);
    }),
  ]);
}
const height = (y: number) => 3.32 + 0.235 * (1 - (y / 1.48) ** 2);
function gable(t: BayCovered, e: number) {
  const x = e < 0 ? -4.09 : end(t);
  const outline = Array.from({ length: 17 }, (_, i) => {
    const y = 1.38 - (i * 2.76) / 16;
    return p(x, y, height(y));
  });
  return part('gable:' + e, [
    box(
      x - (e > 0 ? 0.095 : 0),
      -1.38,
      1.2,
      0.095,
      2.76,
      2.12,
      paint(t),
      texture(t),
    ),
    surface(
      [p(x, -1.38, 3.32), p(x, 1.38, 3.32), ...outline],
      paint(t),
      texture(t),
    ),
    ...endSlots(x, e),
    ...[-1.31, -0.36, 0.36, 1.31].map((y) =>
      box(x + e * 0.021 - 0.025, y - 0.035, 1.2, 0.05, 0.07, 2.12, trim(t)),
    ),
  ]);
}
function roofStrip(x: number, r: number, y: number, n: number) {
  const at = (a: number, b: number, z = 0) => p(a, b, height(b) + z);
  return [
    surface([at(x, y), at(r, y), at(r, n), at(x, n)], roof, 'wagonRoof'),
    ...[x, r].map((a) =>
      surface([at(a, y), at(a, n), at(a, n, -0.04), at(a, y, -0.04)], 0x514f47),
    ),
  ];
}
function canopy(t: BayCovered) {
  const r = end(t) + 0.06;
  return part('roof', [
    ...Array.from({ length: 16 }, (_, i) =>
      roofStrip(-4.16, r, -1.48 + i * 0.185, -1.48 + (i + 1) * 0.185),
    ).flat(),
    ...sides.map((s) =>
      box(-4.16, s * 1.455 - 0.025, 3.28, r + 4.16, 0.05, 0.046, 0x525049),
    ),
    ...(t.cab
      ? []
      : [-3, -1, 1, 3].flatMap((x) => [
          tube(p(x, 0, 3.53), p(x, 0, 3.67), 0.1, iron),
          tube(p(x, 0, 3.66), p(x, 0, 3.72), 0.19, 0x555650),
        ])),
  ]);
}

function endSlots(x: number, e: number) {
  return sides.flatMap((s) =>
    Array.from({ length: 4 }, (_, i) =>
      box(
        x + e * 0.013 - 0.009,
        s * 0.76 - 0.29,
        2.88 + i * 0.078,
        0.018,
        0.58,
        0.038,
        iron,
      ),
    ),
  );
}

function sideSlots(t: BayCovered, s: number) {
  return t.cab
    ? [-2.49, 1.59].flatMap((x) =>
        Array.from({ length: 5 }, (_, i) =>
          box(
            x - 0.4,
            s * 1.396 - 0.013,
            2.73 + i * 0.065,
            0.8,
            0.026,
            0.034,
            iron,
          ),
        ),
      )
    : [];
}

function cans(t: BayCovered, fill: number) {
  return fill > 0
    ? t.doors.map((x, i) =>
        part(
          'milk:' + i,
          [0, -0.7, 0.7]
            .slice(0, fill)
            .flatMap((y) => sides.flatMap((d) => churn(d * 0.27, y))),
          p(x, 0, 1.3),
        ),
      )
    : [];
}

function wallPosts(t: BayCovered, s: number) {
  if (!t.cab) return [];
  return [-3, -1.97, 1.09, 2.08].map((x) =>
    box(x - 0.035, s * 1.398 - 0.019, 1.2, 0.07, 0.038, 2.12, trim(t)),
  );
}
function sideWall(t: BayCovered, s: number) {
  let left = -4.09;
  const spans = t.doors.map((x) => {
    const start = left;
    left = x + t.width / 2;
    return [start, x - t.width / 2];
  });
  spans.push([left, end(t)]);
  const y = s * 1.33;
  return part('wall:' + s, [
    box(-4.09, y - 0.05, 3.07, end(t) + 4.09, 0.1, 0.27, paint(t), texture(t)),
    ...spans.flatMap(([a, b]) => [
      box(a, y - 0.05, 1.2, b - a, 0.1, 1.87, paint(t), texture(t)),
      ...[a + 0.045, b - 0.045].map((x) =>
        box(x - 0.036, s * 1.398 - 0.019, 1.2, 0.072, 0.038, 2.12, trim(t)),
      ),
    ]),
    ...t.doors.map((x) =>
      box(x - t.width / 2, s * 1.35 - 0.05, 1.2, t.width, 0.1, 0.1, iron),
    ),
    ...[1.31, 3.1].map((z) =>
      box(-4.09, s * 1.426 - 0.035, z, end(t) + 4.09, 0.07, 0.06, iron),
    ),
    ...sideSlots(t, s),
    ...wallPosts(t, s),
  ]);
}
export function baySlide(s: number, d: number, open: number) {
  return {
    origin: p(
      Math.sign(d) * (Math.abs(d) === 2 ? 1.77 : 1.32) * open,
      s * 1.46,
      0,
    ),
    yaw: 0,
  };
}
function door(t: BayCovered, s: number, i: number, open: number) {
  const d = t.cab ? 2 : i ? 1 : -1;
  const w = t.width + 0.095,
    a = -w / 2,
    y = s * 0.059;
  const at = baySlide(s, d, open).origin;
  return {
    id: 'nm:door:' + s + ':' + d,
    parent: 'nm',
    origin: p(t.doors[i] + at.x, at.y),
    shapes: [
      box(a, -0.04, 1.33, w, 0.08, 1.77, paint(t), texture(t)),
      ...[a + 0.034, -a - 0.034].map((x) =>
        box(x - 0.034, y - 0.019, 1.37, 0.068, 0.038, 1.73, trim(t)),
      ),
      ...[1.39, 2.2, 3.01].map((z) =>
        box(a, y - 0.02, z, w, 0.04, 0.067, trim(t)),
      ),
      tube(p(a + 0.09, y, 1.52), p(-a - 0.09, y, 2.99), 0.034, trim(t)),
      tube(
        p(-Math.sign(d) * (w / 2 - 0.14), s * 0.1, 1.91),
        p(-Math.sign(d) * (w / 2 - 0.14), s * 0.1, 2.26),
        0.027,
        iron,
      ),
    ],
  };
}
function adapt(items: Part[], shift = 0) {
  return items.map((item) => ({
    ...item,
    id: item.id.replace('g10:', 'nm:'),
    parent: 'nm',
    origin: p(item.origin.x + shift, item.origin.y, item.origin.z),
  }));
}
export function placedBayCovered(
  t: BayCovered,
  yaw = 0,
  side = 0,
  open = 0,
  cut = false,
  fill = 0,
  phase = 0,
) {
  const parts: Part[] = [
    { id: 'nm', origin: p(), yaw, shapes: [], anchors: bayCoveredAnchors(t) },
    frame(t),
    ...adapt(wagonRunningGear(bayCoveredSize.axleBase, true, phase)),
    ...sides.flatMap((e) => [
      fittings(t, e),
      gable(t, e),
      board(t, e),
      sideWall(t, e),
      ...t.doors.map((_, i) => door(t, e, i, e === side ? open : 0)),
    ]),
    ...(t.cab ? adapt(g10BrakeCab(), beam - 4.3) : []),
    ...(cut ? [] : [canopy(t)]),
    ...cans(t, fill),
  ];
  return placeAssembly({ id: 'nm', parts }, {});
}
function lettering(
  x: number,
  reverseX: number,
  z: number,
  lines: string[],
  size: number,
  ink: number,
): WagonPlate {
  return {
    x,
    reverseX,
    y: 1.39,
    z,
    height: 0,
    mark: null,
    ink,
    caption: { district: '', lines, size },
  };
}

export function bayCoveredPlates(t: BayCovered): WagonPlate[] {
  if (t.cab) {
    const ink = 0xfff8ea;
    const data = ['Radst. 4,5 m', 'Ladegew. 15000 kg'];
    return [
      {
        ...lettering(
          -2.49,
          1.59,
          2.38,
          ['München', t.number.replace(' ', ''), 'Nm'],
          0.15,
          ink,
        ),
        height: 0.34,
        mark: 'bayern',
      },
      lettering(-3.54, 2.56, 2.71, data, 0.078, ink),
    ];
  }
  return gkPlates(t);
}
function gkPlates(t: BayCovered): WagonPlate[] {
  const ink = 0x262b26;
  return [
    lettering(
      -3.05,
      3.05,
      2.33,
      ['K.Bay.Sts.B.', 'München ' + t.number, 'Gk'],
      0.145,
      ink,
    ),
    { x: 0, reverseX: 0, y: 1.391, z: 2.51, height: 0.38, mark: 'bayern' },
    lettering(0, 0, 2.04, ['Milchwagen'], 0.149, ink),
  ];
}
