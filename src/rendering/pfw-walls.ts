import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import {
  PFW as G,
  PFW_ATTENDANT,
  PFW_DARK_WOOD,
  PFW_DOOR_TOP,
  PFW_FLAP,
  PFW_IRON,
  PFW_ROW,
  PFW_STALLS,
  PFW_WOOD,
  pfwOpen,
  pfwOpening,
  pfwPart as part,
  type PfwMotion,
} from './pfw-spec';
import { pfwRoofZ } from './pfw-roof-profile';

type Hole = { from: number; to: number; bottom: number; top: number };
function holes(motion: PfwMotion, side: number): Hole[] {
  const open = pfwOpen(motion, side) > 0;
  const stalls = PFW_STALLS.map((s) =>
    open
      ? { from: s.from, to: s.to, bottom: G.floor, top: PFW_DOOR_TOP }
      : { ...pfwOpening(s), bottom: PFW_FLAP, top: PFW_DOOR_TOP },
  ).filter(() => open || motion.hatch > 0);
  return open
    ? [...stalls, { ...PFW_ATTENDANT, bottom: G.floor, top: PFW_DOOR_TOP }]
    : stalls;
}
const EDGE = G.halfWidth;

export function pfwWalls(motion: PfwMotion) {
  return [
    part('floor', [
      box(
        G.bodyRear,
        -1.35,
        G.floor - 0.1,
        G.bodyFront - G.bodyRear,
        2.7,
        0.1,
        0x756048,
        'timber',
      ),
    ]),
    ...[-1, 1].map((side) =>
      part('side:' + side, sideWall(side, holes(motion, side))),
    ),
    ...[-1, 1].map((end) => part('wall-end:' + end, endWall(end))),
    ...[-1, 1].map((side) =>
      part('stall-dark:' + side, dark(side, holes(motion, side))),
    ),
  ];
}
function rows(x0: number, x1: number, z: number, list: Hole[]) {
  const cuts = list
    .filter((h) => z >= h.bottom - 0.01 && z < h.top - 0.01)
    .filter((h) => h.to > x0 && h.from < x1)
    .sort((a, b) => a.from - b.from);
  const spans: [number, number][] = [];
  let at = x0;
  for (const h of cuts) {
    if (h.from > at) spans.push([at, h.from]);
    at = Math.max(at, h.to);
  }
  if (at < x1) spans.push([at, x1]);
  return spans;
}
const wood = (
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  color = PFW_WOOD,
) => box(x, y, z, w, d, h, color, 'wagonWood');
function backing(side: number, list: Hole[]) {
  const y = side * (EDGE - 0.1) - 0.035;
  const levels = [
    ...new Set([G.floor, G.eaves, ...list.flatMap((h) => [h.bottom, h.top])]),
  ].sort((a, b) => a - b);
  return levels.slice(1).flatMap((top, i) => {
    const z = levels[i];
    return rows(G.bodyRear, G.bodyFront, z, list).map(([a, b]) =>
      wood(a, y, z, b - a, 0.07, top - z, PFW_DARK_WOOD),
    );
  });
}
function planks(side: number, list: Hole[]) {
  const y = side * (EDGE - 0.045) - 0.045;
  return Array.from({ length: 16 }, (_, i) => {
    const z = G.floor + i * PFW_ROW;
    return rows(G.bodyRear, G.bodyFront, z, list).map(([a, b]) =>
      wood(a, y, z + 0.006, b - a, 0.09, PFW_ROW - 0.012),
    );
  }).flat();
}
function ironwork(side: number) {
  const posts = [G.bodyRear + 0.03, G.bodyFront - 0.03];
  const length = G.bodyFront - G.bodyRear + 0.08;
  return [
    ...posts.map((x) =>
      box(
        x - 0.04,
        side * (EDGE + 0.005) - 0.025,
        G.floor - 0.04,
        0.08,
        0.05,
        G.eaves - G.floor + 0.04,
        PFW_IRON,
      ),
    ),
    ...[G.floor - 0.07, G.eaves - 0.05].map((z) =>
      box(
        G.bodyRear - 0.04,
        side * (EDGE + 0.01) - 0.06,
        z,
        length,
        0.12,
        0.07,
        0x3b3e33,
      ),
    ),
  ];
}
function sideWall(side: number, list: Hole[]) {
  return [
    ...backing(side, list),
    ...planks(side, list),
    ...ironwork(side),
    ...list.flatMap((h) => reveal(h, side)),
  ];
}
function reveal(h: Hole, side: number) {
  const y = side * (EDGE - 0.055) - 0.055;
  return [
    box(
      h.from - 0.02,
      y,
      h.bottom - 0.05,
      h.to - h.from + 0.04,
      0.11,
      0.05,
      0x5d3b2b,
      'wagonWood',
    ),
    ...[h.from - 0.025, h.to - 0.015].map((x) =>
      box(x, y, h.bottom, 0.04, 0.11, h.top - h.bottom, 0x5d3b2b, 'wagonWood'),
    ),
  ];
}
function dark(side: number, list: Hole[]) {
  const inner = { ...PFW_ATTENDANT, bottom: PFW_FLAP, top: PFW_DOOR_TOP };
  return [...list, inner].map((h) =>
    box(
      h.from,
      side > 0 ? 0 : -(EDGE - 0.4),
      h.bottom,
      h.to - h.from,
      EDGE - 0.4,
      h.top - h.bottom,
      0x2e2620,
    ),
  );
}
function endWall(end: number) {
  const x = end > 0 ? G.bodyFront : G.bodyRear,
    width = (EDGE - 0.05) * 2;
  return [
    ...Array.from({ length: 16 }, (_, i) =>
      wood(
        x - 0.045,
        -EDGE + 0.05,
        G.floor + i * PFW_ROW + 0.006,
        0.09,
        width,
        PFW_ROW - 0.012,
      ),
    ),
    wood(
      x - end * 0.02 - 0.035,
      -EDGE + 0.05,
      G.floor,
      0.07,
      width,
      G.eaves - G.floor,
      PFW_DARK_WOOD,
    ),
    ...gable(x + end * 0.046),
    ...endIron(x, end),
  ];
}
function endIron(x: number, end: number) {
  return [
    ...[-1.2, 0, 1.2].map((y) =>
      box(
        x + end * 0.05 - 0.026,
        y - 0.033,
        G.floor - 0.03,
        0.052,
        0.066,
        G.eaves - G.floor + 0.03,
        PFW_IRON,
      ),
    ),
    ...[-1, 1].map((side) =>
      tube(
        point(x + end * 0.08, side * 1.05, 1.5),
        point(x + end * 0.08, side * 1.05, 2.3),
        0.016,
        0x343d33,
      ),
    ),
  ];
}
function gable(x: number) {
  const n = 12;
  const pts = [
    point(x, -EDGE, G.eaves),
    point(x, EDGE, G.eaves),
    ...Array.from({ length: n + 1 }, (_, i) => {
      const y = EDGE - (i * EDGE * 2) / n;
      return point(x, y, pfwRoofZ(y) - 0.01);
    }),
  ];
  return [pts, [...pts].reverse()].map((p) =>
    surface(p, PFW_DARK_WOOD, 'wagonWood'),
  );
}
