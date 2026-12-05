import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { ESTATE as H, DORMER_X } from './worker-estate-layout';
import { estateDrainage, estateChimneys } from './worker-estate-roof-trim';

export const ESTATE_ROOF = {
  x: H.width / 2 + 0.3,
  y: H.depth / 2 + 0.3,
  ridge: H.width / 2 - H.hip,
};
export const estateRoofZ = (y: number) =>
  H.eave + H.rise * (1 - Math.abs(y) / ESTATE_ROOF.y);
const roofHalfX = (y: number) =>
  ESTATE_ROOF.ridge +
  ((ESTATE_ROOF.x - ESTATE_ROOF.ridge) * Math.abs(y)) / ESTATE_ROOF.y;
export function estateRoof(): Part[] {
  return [
    {
      id: 'house:estate:roof',
      parent: 'house',
      origin: point(),
      shapes: [...roofSides(), ...roofHips(), ...roofCaps()],
    },
    ...estateChimneys(),
    {
      id: 'house:estate:drainage',
      parent: 'house',
      origin: point(),
      shapes: estateDrainage(),
    },
  ];
}
function roofSides() {
  const levels = [
    ...new Set([
      0.5223,
      1.4921,
      3.5,
      ...Array.from({ length: 25 }, (_, i) => (ESTATE_ROOF.y * i) / 24),
    ]),
  ].sort((a, b) => a - b);
  return [-1, 1].flatMap((side) =>
    levels.slice(1).flatMap((b, i) => roofRow(levels[i], b, side)),
  );
}
function roofRow(a: number, b: number, side: number) {
  const holes = side > 0 && a >= 0.5223 && b <= 3.5;
  const edges = (y: number) =>
    holes
      ? [
          -ESTATE_ROOF.x,
          ...DORMER_X.flatMap((x) => [x - holeWidth(y), x + holeWidth(y)]),
          ESTATE_ROOF.x,
        ]
      : [-ESTATE_ROOF.x, ESTATE_ROOF.x];
  const lower = edges(a),
    upper = edges(b);
  return lower
    .slice(1)
    .flatMap((right, i) =>
      holes && i % 2 === 1
        ? []
        : roofTiles(
            Math.max(lower[i], -roofHalfX(a)),
            Math.min(right, roofHalfX(a)),
            Math.max(upper[i], -roofHalfX(b)),
            Math.min(upper[i + 1], roofHalfX(b)),
            side * a,
            side * b,
          ),
    );
}
const holeWidth = (y: number) =>
  Math.min(0.82, Math.max(0, ((y - 0.5223) * 0.82) / (1.4921 - 0.5223)));
function roofTiles(
  l1: number,
  r1: number,
  l2: number,
  r2: number,
  a: number,
  b: number,
) {
  const n = Math.ceil(Math.max(r1 - l1, r2 - l2) / 0.4);
  return Array.from({ length: n }, (_, i) =>
    roofStrip(
      l1 + ((r1 - l1) * i) / n,
      l1 + ((r1 - l1) * (i + 1)) / n,
      l2 + ((r2 - l2) * i) / n,
      l2 + ((r2 - l2) * (i + 1)) / n,
      a,
      b,
    ),
  ).flat();
}
function roofStrip(
  l1: number,
  r1: number,
  l2: number,
  r2: number,
  a: number,
  b: number,
) {
  const p = (x: number, y: number, lift: number) =>
    point(x, y, estateRoofZ(y) + lift);
  return [
    surface(
      [p(l1, a, 0.025), p(r1, a, 0.025), p(r2, b, 0.055), p(l2, b, 0.055)],
      0xa2694d,
      'hutRoof',
    ),
    surface(
      [p(l2, b, 0.025), p(r2, b, 0.025), p(r2, b, 0.055), p(l2, b, 0.055)],
      0x79513d,
    ),
  ];
}
function roofHips() {
  return [-1, 1].flatMap((side) =>
    Array.from({ length: 24 }, (_, i) => {
      const a = i / 24,
        b = (i + 1) / 24;
      const p = (f: number, y: number) =>
        point(
          side * (ESTATE_ROOF.ridge + f * (ESTATE_ROOF.x - ESTATE_ROOF.ridge)),
          y * f * ESTATE_ROOF.y,
          H.eave + H.rise * (1 - f) + 0.04,
        );
      return surface(
        [p(a, -1), p(a, 1), p(b, 1), p(b, -1)],
        0xa2694d,
        'hutRoof',
      );
    }),
  );
}
function roofCaps() {
  const ridge = H.eave + H.rise + 0.06;
  return [
    tube(
      point(-ESTATE_ROOF.ridge, 0, ridge),
      point(ESTATE_ROOF.ridge, 0, ridge),
      0.09,
      0x975e43,
      'hutRoof',
    ),
    ...[-1, 1].flatMap((s) =>
      [-1, 1].map((t) =>
        tube(
          point(s * ESTATE_ROOF.ridge, 0, ridge),
          point(s * ESTATE_ROOF.x, t * ESTATE_ROOF.y, H.eave + 0.06),
          0.065,
          0x975e43,
          'hutRoof',
        ),
      ),
    ),
  ];
}
