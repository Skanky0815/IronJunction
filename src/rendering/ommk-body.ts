import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { interior, ommkWood, ommkPost, ommkBrace } from './ommk-panels';
import { OMMK, ommkPart, ommkSpec, type OmmkVariant } from './ommk-spec';
export function ommkBody(v: OmmkVariant) {
  const spec = ommkSpec(v);
  return [
    ommkPart('floor', floor(spec.bodyLength - 0.08)),
    ...[-1, 1].map((s) => ommkPart(`wall:${s}`, sideWall(s, spec))),
    ...[-1, 1].map((e) => ommkPart(`end-wall:${e}`, endWall(e, spec))),
  ];
}
function floor(length: number) {
  return [
    box(-3.86, -1.4, 1.18, length, 2.8, 0.1, OMMK.black),
    ...Array.from({ length: 39 }, (_, i) =>
      box(
        -3.86 + (i * length) / 39,
        -1.36,
        1.28,
        length / 39,
        2.72,
        0.08,
        i % 3 ? 0x8c9188 : 0x999d94,
        'wagonInteriorWood',
      ),
    ),
  ];
}
function sideWall(s: number, spec: ReturnType<typeof ommkSpec>) {
  const spans = spec.high
    ? [
        [-3.86, 1.14],
        [-1.18, 1.66],
        [2.02, 1.14],
      ]
    : [
        [-3.86, 3.11],
        [0.75, 3.11],
      ];
  return [
    ...spans.flatMap(([x, length]) => ommkWood(x, length, s, spec.height)),
    ...wallPosts(s, spec),
    ...[1.24, spec.top].map((z) =>
      box(-3.9, s * 1.43 - 0.045, z, spec.bodyLength, 0.09, 0.065, OMMK.iron),
    ),
    ...[-1, 1].flatMap((e) =>
      ommkBrace(
        e < 0 ? -3.78 : spec.bodyEnd - 0.12,
        spec.high ? (e < 0 ? -2.8 : 2.1) : e * 0.85,
        s,
        spec.high ? 2.45 : spec.top,
      ),
    ),
    ...endGrips(s, spec),
  ];
}
function endGrips(s: number, spec: ReturnType<typeof ommkSpec>) {
  return [-1, 1].map((e) =>
    tube(
      point(e < 0 ? -3.78 : spec.bodyEnd - 0.12, s * 1.5, spec.top - 0.08),
      point(e < 0 ? -3.78 : spec.bodyEnd - 0.12, s * 1.5, spec.top + 0.18),
      0.022,
      OMMK.black,
    ),
  );
}
function endWall(e: number, spec: ReturnType<typeof ommkSpec>) {
  const rows = Math.round(spec.height / 0.19),
    step = spec.height / rows,
    offset = e > 0 ? spec.bodyEnd - 3.9 : 0;
  return [
    ...endPlanks(e, rows, step, offset),
    ...[-1.32, 0, 1.26].map((y) =>
      box(
        e * 3.89 + offset - 0.035,
        y,
        1.24,
        0.07,
        0.065,
        spec.height + 0.07,
        OMMK.iron,
      ),
    ),
    box(
      e * 3.89 + offset - 0.04,
      -1.43,
      spec.top,
      0.08,
      2.86,
      0.065,
      OMMK.iron,
    ),
    ...endHinges(e, offset),
  ];
}

function endPlanks(e: number, rows: number, step: number, offset: number) {
  return [
    ...Array.from({ length: rows }, (_, i) =>
      interior(
        box(
          e * 3.825 + offset - 0.035,
          -1.36,
          OMMK.floor + i * step,
          0.07,
          2.72,
          step,
          OMMK.brown,
          'wagonWood',
        ),
        e > 0 ? 'xMin' : 'xMax',
      ),
    ),
  ];
}

function endHinges(e: number, offset: number) {
  return [
    ...[-0.95, 0.95].map((y) =>
      tube(
        point(e * 3.9 + offset, y, 1.31),
        point(e * 3.99 + offset, y, 1.31),
        0.065,
        OMMK.iron,
      ),
    ),
  ];
}

function wallPosts(s: number, spec: ReturnType<typeof ommkSpec>) {
  return [
    ...(spec.high
      ? [-3.82, -2.76, -1.14, 0.44, 2.06, 3.12]
      : [-3.82, -2.55, -0.78, 0.78, 2.55, 3.82]
    ).flatMap((x) => ommkPost(x, s, spec.height)),
  ];
}
