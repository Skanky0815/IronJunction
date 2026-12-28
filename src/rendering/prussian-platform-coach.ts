import { relativePostShape } from './pwpost-doors';
import { point as p } from './modular/assembly';
import { surface, box, tube } from './platform-primitives';
import { expressPart, EXPRESS as E } from './express-coach-spec';
import { pane } from './bay-express';
import { lining } from './coach-lining';
const dark = 0x232527,
  olive = 0x555344,
  brown = 0x926256,
  brass = 0xe6b762;
const sides = [-1, 1];
const pairs = [-3.88, -1.84, 0.12, 1.94, 3.8];
const opposite = [
  [-3.8, 2],
  [-2.08, 1],
  [-0.83, 1],
  [0.42, 1],
  [1.82, 2],
  [3.79, 2],
];
export const emblemX = (s: number) => (s > 0 ? 1.03 : 1.04);
export function prussianSide(s: number, end: number) {
  const y = s * 1.45;
  const bays = s > 0 ? pairs.map((x) => [x, 2]) : opposite;
  const face = y + s * 0.027;
  return [
    ...bays.flatMap(([x, n], i) => {
      const left = i ? (bays[i - 1][0] + x) / 2 : -end;
      const right = i === bays.length - 1 ? end : (x + bays[i + 1][0]) / 2;
      return field(y, x, n, left, right);
    }),
    ...[1.3, 3.36].map((z) => lining(face, -end, z, 2 * end, 0.062, dark)),
    ...sides.flatMap((d) => [
      lining(face, d * (end - 0.036) - 0.035, 1.36, 0.07, 2, dark),
      lining(face, d * 3.8 - 0.105, 1.625, 0.21, 0.3, dark),
      lining(face, d * 3.8 + d * 0.33 - 0.135, 1.97, 0.27, 0.078, 0xe6ded0),
    ]),
    lining(face, emblemX(s) - 0.175, 2.88, 0.35, 0.27, dark),
  ];
}
function field(y: number, x: number, n: number, l: number, r: number) {
  const s = Math.sign(y),
    at = y - s * 0.04;
  const color = x < -1 ? olive : brown;
  const boxAt = (a: number, b: number, z: number, h: number) =>
    box(a, at - 0.04, z, b - a, 0.08, h, color, 'coachPaint');
  const w = n === 2 ? 0.51 : 0.57;
  const xs = n === 2 ? [x - 0.31, x + 0.31] : [x];
  const width = n === 2 ? 1.13 : 0.57;
  return [
    boxAt(l, r, 1.3, 0.88),
    boxAt(l, r, 3.18, 0.25),
    boxAt(l, x - width / 2, 2.18, 1),
    boxAt(x + width / 2, r, 2.18, 1),
    ...(n === 2 ? [boxAt(x - 0.055, x + 0.055, 2.18, 1)] : []),
    ...xs.flatMap((a) => pane(a, w, y, 2.18, 3.18, false, brass)),
    ...fieldMoulding(y, x, width),
  ];
}
function fieldMoulding(y: number, x: number, width: number) {
  const s = Math.sign(y);
  return [
    ...sides.map((d) =>
      lining(
        y + s * 0.028,
        x + d * (width / 2 + 0.055) - 0.023,
        1.34,
        0.046,
        2.02,
        dark,
      ),
    ),
    ...[2.115, 3.2].map((z) =>
      lining(
        y + s * 0.029,
        x - width / 2 - 0.117,
        z,
        width + 0.234,
        0.054,
        dark,
      ),
    ),
  ];
}
export function prussianEnd(s: number, end: number) {
  const x = end * s,
    tip = (end + 1.02) * s;
  const wall = s > 0 ? tip : x;
  return [
    ...endWall(wall, s),
    ...(s < 0
      ? balcony(x, tip)
      : sides.map((d) =>
          box(
            end,
            d * 1.32 - 0.04,
            3.35,
            1.03,
            0.08,
            0.14,
            brown,
            'coachPaint',
          ),
        )),
  ];
}
function endWall(wall: number, s: number) {
  const half = s > 0 ? 1.36 : 1.45;
  return [
    box(
      wall - 0.045,
      -half,
      1.3,
      0.09,
      half * 2,
      2.13,
      s > 0 ? brown : dark,
      'coachPaint',
    ),
    box(
      wall + s * 0.055 - 0.02,
      -0.39,
      1.31,
      0.04,
      0.78,
      1.94,
      s > 0 ? brown : olive,
      'coachPaint',
    ),
    ...[-0.79, 0, 0.79].map((a) =>
      box(wall + s * 0.08 - 0.015, a - 0.21, 2.23, 0.03, 0.42, 0.84, 0x444849),
    ),
  ];
}
function balcony(x: number, tip: number) {
  return [
    ...sides.flatMap((d) => [
      tube(p(tip, d * 1.28, 1.28), p(tip, d * 1.28, 3.49), 0.026, dark),
      tube(p(tip, d * 1.28, 3.13), p(tip + 0.39, d * 1.28, 3.49), 0.026, dark),
      tube(p(tip, d * 1.28, 3.48), p(x, d * 1.28, 3.48), 0.034, dark),
      box(tip - 0.036, d * 0.83 - 0.45, 1.3, 0.072, 0.9, 1, dark),
      tube(p(x, d * 1.35, 1.3), p(x, d * 1.35, 2.48), 0.021, dark),
    ]),
    box(tip - 0.032, -0.38, 1.3, 0.064, 0.76, 0.61, dark),
    tube(p(tip, -0.38, 2.05), p(tip, 0.38, 2.05), 0.025, dark),
  ];
}
export function prussianDoors(end: number) {
  return sides.map((d) => {
    const hinge = p(end + 0.97, d * 1.32);
    const shapes = vestibule(end, d).map((shape) =>
      relativePostShape(shape, hinge),
    );
    return {
      ...expressPart('entry-door:1:' + d, shapes, hinge),
      drive: 'entry:1:' + d,
      anchors: { hinge: p(0, 0, E.floor), threshold: p(-0.47, 0, E.floor) },
    };
  });
}
function vestibule(end: number, d: number) {
  const y = d * 1.32,
    x = end + 0.5;
  return [
    box(end, y - 0.04, 1.3, 1.03, 0.08, 0.88, brown, 'coachPaint'),
    box(end, y - 0.04, 3.18, 1.03, 0.08, 0.17, brown, 'coachPaint'),
    ...sides.map((i) =>
      box(
        x + i * 0.405 - 0.1,
        y - 0.04,
        2.18,
        0.21,
        0.08,
        1,
        brown,
        'coachPaint',
      ),
    ),
    ...pane(x, 0.61, y + d * 0.04, 2.18, 3.18, false, brass),
    ...sides.map((i) =>
      tube(
        p(x + i * 0.45, y + d * 0.085, 1.32),
        p(x + i * 0.45, y + d * 0.085, 3.37),
        0.023,
        dark,
      ),
    ),
    box(x - 0.42, y + d * 0.09 - 0.02, 1.98, 0.17, 0.04, 0.04, brass),
  ];
}
export function prussianRoof(end: number) {
  const crown = end + 0.19;
  return [
    roofShell(end),
    expressPart(
      'clerestory',
      sides.flatMap((s) => clerestory(crown, s)),
    ),
    expressPart('clerestory-roof', [clerestoryCap(crown)]),
    expressPart('roof-vents', roofLamps()),
  ];
}
function roofShell(end: number) {
  const span = end + 1.19;
  const at = (s: number, i: number) =>
    p(span * s, (1.57 * i) / 8, 3.74 - 0.32 * (i / 8) ** 2);
  return expressPart('roof', [
    ...Array.from({ length: 16 }, (_, i) =>
      surface(
        [at(-1, i - 8), at(1, i - 8), at(1, i - 7), at(-1, i - 7)],
        E.roof,
        'coachRoof',
      ),
    ),
    ...sides.flatMap((s) => [
      surface(
        Array.from({ length: 17 }, (_, i) => ({
          ...at(s, s * (i - 8)),
          x: s > 0 ? end + 1.02 : -end,
        })),
        s > 0 ? brown : dark,
      ),
      tube(at(-1, s * 8), at(1, s * 8), 0.035, E.roof),
    ]),
  ]);
}
function clerestoryCap(crown: number) {
  return box(
    -crown - 0.075,
    -0.655,
    4.02,
    crown * 2 + 0.15,
    1.31,
    0.054,
    E.roof,
    'coachRoof',
  );
}
function roofLamps() {
  return pairs.flatMap((x) => [
    tube(p(x, 0, 4.07), p(x, 0, 4.21), 0.074, 0x939292),
    tube(p(x, 0, 4.21), p(x, 0, 4.235), 0.125, E.roof),
  ]);
}
function clerestory(span: number, s: number) {
  const split =
    s > 0 ? (pairs[1] + pairs[2]) / 2 : (opposite[1][0] + opposite[2][0]) / 2;
  const y = s > 0 ? 0.54 : -0.58;
  return [
    box(-span, y, 3.69, span + split, 0.04, 0.33, olive, 'coachPaint'),
    box(split, y, 3.69, span - split, 0.04, 0.33, brown, 'coachPaint'),
    box(
      s * (span - 0.02) - 0.02,
      -0.54,
      3.69,
      0.04,
      1.08,
      0.33,
      s > 0 ? brown : olive,
      'coachPaint',
    ),
    ...Array.from({ length: 13 }, (_, i) => {
      const x = ((i - 6) * (span - 0.35)) / 6;
      return [
        lining(s * 0.585, x - 0.29, 3.758, 0.58, 0.21, dark),
        lining(s * 0.593, x - 0.245, 3.796, 0.49, 0.134, 0x84938e),
      ];
    }).flat(),
  ];
}
