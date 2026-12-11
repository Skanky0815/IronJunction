import { point, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { brakeCabGlass } from './brake-cab-interior';
import {
  PFW as G,
  PFW_ATTENDANT as A,
  PFW_DOOR_TOP,
  PFW_FLAP,
  PFW_WOOD,
} from './pfw-spec';

export const PFW_OUT = G.halfWidth + 0.06;
const LEAF = 0.05,
  BATTEN = 0x3e2419,
  STRAP = 0x34392f;
const wood = (
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  color = PFW_WOOD,
) => box(x, y, z, w, d, h, color, 'wagonWood');

export function pfwFlap(from: number, to: number, side: number, angle: number) {
  const height = PFW_FLAP - G.floor,
    sin = Math.sin(angle),
    cos = Math.cos(angle);
  const at = (x: number, v: number, d = 0): Vec3 =>
    point(x, side * (PFW_OUT + v * sin - d * cos), G.floor + v * cos + d * sin);
  const rh = height / 9;
  const quad = (v0: number, v1: number, d: number) => {
    const pts = [
      at(from, v0, d),
      at(to, v0, d),
      at(to, v1, d),
      at(from, v1, d),
    ];
    return [pts, [...pts].reverse()].map((p) =>
      surface(p, PFW_WOOD, 'wagonWood'),
    );
  };
  return [
    ...Array.from({ length: 9 }, (_, i) =>
      quad(i * rh + 0.006, (i + 1) * rh - 0.006, 0),
    ).flat(),
    ...quad(0, height, LEAF),
    ...flapIron(from, to, height, at),
  ];
}
function flapIron(
  from: number,
  to: number,
  height: number,
  at: (x: number, v: number, d?: number) => Vec3,
) {
  const rail = (a: Vec3, b: Vec3, r = 0.035, c = BATTEN) => tube(a, b, r, c);
  return [
    ...[from + 0.035, to - 0.035].map((x) =>
      rail(at(x, 0.03, -0.02), at(x, height - 0.03, -0.02)),
    ),
    ...[0.04, height - 0.04].map((v) =>
      rail(at(from, v, -0.02), at(to, v, -0.02)),
    ),
    ...[from + 0.25, to - 0.25].map((x) =>
      rail(at(x, 0, -0.04), at(x, height * 0.55, -0.04), 0.02, STRAP),
    ),
  ];
}
export function pfwLeaf(
  width: number,
  side: number,
  dir: number,
  grip = false,
) {
  const height = PFW_DOOR_TOP - PFW_FLAP,
    x0 = dir > 0 ? 0 : -width,
    y = side > 0 ? -LEAF : 0,
    h = height / 6,
    face = y + side * 0.035;
  return [
    ...Array.from({ length: 6 }, (_, i) =>
      wood(x0 + 0.01, y, i * h + 0.006, width - 0.02, LEAF, h - 0.012),
    ),
    ...[x0, x0 + width - 0.07].map((x) =>
      wood(x, face, 0, 0.07, LEAF, height, BATTEN),
    ),
    ...[0, height - 0.07].map((z) =>
      wood(x0, face, z, width, LEAF, 0.07, BATTEN),
    ),
    ...leafIron(x0, width, height, y, side, dir),
    ...(grip ? leafGrip(x0, width, height, side) : []),
  ];
}
function leafGrip(x0: number, width: number, height: number, side: number) {
  const z = height * 0.45,
    a = x0 + 0.14,
    b = x0 + width - 0.14;
  return [
    tube(point(a, side * 0.1, z), point(b, side * 0.1, z), 0.016, STRAP),
    ...[a, b].map((x) =>
      tube(point(x, side * 0.03, z), point(x, side * 0.1, z), 0.012, STRAP),
    ),
  ];
}
function leafIron(
  x0: number,
  width: number,
  height: number,
  y: number,
  side: number,
  dir: number,
) {
  const brace = y + side * 0.06 + LEAF / 2;
  return [
    tube(
      point(x0 + 0.08, brace, 0.1),
      point(x0 + width - 0.08, brace, height - 0.1),
      0.028,
      BATTEN,
      'wagonWood',
    ),
    ...[0.15, height - 0.2].map((z) =>
      box(
        dir > 0 ? x0 - 0.02 : x0 + width * 0.45,
        y + side * 0.03,
        z,
        width * 0.57,
        LEAF,
        0.045,
        STRAP,
      ),
    ),
  ];
}
export function pfwAttendantDoor(side: number) {
  const w = A.to - A.from,
    top = PFW_DOOR_TOP - G.floor,
    sill = PFW_FLAP - G.floor,
    y = side > 0 ? -LEAF : 0,
    face = y + side * 0.03,
    bw = (w - 0.16) / 5;
  return [
    ...Array.from({ length: 5 }, (_, i) =>
      wood(0.08 + i * bw + 0.005, y, 0, bw - 0.01, LEAF, sill, 0xa0624c),
    ),
    wood(0.08, y, top - 0.14, w - 0.16, LEAF, 0.1, 0xa0624c),
    ...[0, w - 0.08].map((x) => wood(x, face, 0, 0.08, LEAF, top, BATTEN)),
    ...[0, sill - 0.06, top - 0.08].map((z) =>
      wood(0, face, z, w, LEAF, 0.08, BATTEN),
    ),
    ...brakeCabGlass(
      point(0.09, side * 0.005, sill + 0.04),
      w - 0.18,
      top - sill - 0.22,
      'y',
    ),
    tube(
      point(w - 0.14, side * 0.02 + side * LEAF, 0.86),
      point(w - 0.14, side * 0.02 + side * LEAF, 1.1),
      0.016,
      0xb9a46a,
    ),
  ];
}
export function pfwAttendantSurround(side: number) {
  const y = side * (PFW_OUT - 0.04) - 0.02,
    top = PFW_DOOR_TOP;
  return [
    ...[A.from - 0.04, A.to].map((x) =>
      box(x, y, G.floor, 0.04, 0.04, top - G.floor, 0x241812),
    ),
    box(A.from - 0.04, y, top, A.to - A.from + 0.08, 0.04, 0.04, 0x241812),
    box(
      A.from - 0.05,
      side * (PFW_OUT + 0.17) - 0.13,
      0.7,
      A.to - A.from + 0.1,
      0.26,
      0.04,
      0x4c5546,
    ),
  ];
}
const RAIL_Z = G.floor + 1.08;
export function pfwSideRail(
  side: number,
  stalls: { from: number; to: number }[],
) {
  const gaps = [...stalls, A]
    .map((g) => [g.from - 0.08, g.to + 0.08])
    .sort((a, b) => a[0] - b[0]);
  const ends = [G.bodyRear + 0.15, ...gaps.flat(), G.bodyFront - 0.15];
  const y = side * (PFW_OUT + 0.07),
    wall = side * (PFW_OUT - 0.02);
  return Array.from({ length: ends.length / 2 }, (_, i) => [
    ends[i * 2],
    ends[i * 2 + 1],
  ])
    .filter(([a, b]) => b - a > 0.2)
    .flatMap(([a, b]) => [
      tube(point(a, y, RAIL_Z), point(b, y, RAIL_Z), 0.016, STRAP),
      ...[a, b].map((x) =>
        tube(point(x, wall, RAIL_Z), point(x, y, RAIL_Z), 0.012, STRAP),
      ),
    ]);
}
