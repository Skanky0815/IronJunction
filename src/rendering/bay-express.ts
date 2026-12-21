import { thirdClassInterior } from './bay-third-class';
import { bavarianCoaches, type BayVariant } from '../shared/bay-express';
import { bayBogieFrame } from './bay-express-bogie';
import { bayDoorLines, bayPanelLines } from './bay-express-lining';
import { point as p } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { EXPRESS as E, expressPart } from './express-coach-spec';
import { coachLayoutParts, coachLayoutX } from './express-coach-layout';
import { expressFrame } from './express-coach-frame';
import { expressEntrances } from './express-coach-entrances';
import { expressEnds } from './express-coach-ends';
import { coachBogies } from './express-coach-bogies';
import { bayCompartments, expressAnchors } from './express-coach-anchors';
import { WAGON_GLASS_ALPHA } from './wagon-glass';
import { bayRoof } from './bay-express-roof';

const cache = new Map<BayVariant, Part[]>();
const sides = [-1, 1];
const green = 0x58765d;
export { green as bayGreen };
const wallEnd = (v: BayVariant) =>
  coachLayoutX(bavarianCoaches[v].length, E.doorBayStart);
export function paintFitting(part: Part): Part {
  const shapes = part.shapes.map((s) =>
    s.color === E.green ? { ...s, color: green } : s,
  );
  if (part.id.startsWith('express:entry-door:')) {
    shapes.push(
      ...bayDoorLines(Math.sign(part.origin.x), Math.sign(part.origin.y)),
    );
  }
  return { ...part, shapes };
}
export function bayCoachParts(v: BayVariant) {
  const saved = cache.get(v);
  if (saved) return saved;
  const { length, pivot, base } = bavarianCoaches[v];
  const fittings = coachLayoutParts(length, [
    ...expressFrame(false, v === 'bay11'),
    ...expressEntrances('ab4u'),
    ...expressEnds('ab4u'),
  ]);
  const model: Part[] = [
    { id: 'express', origin: p(), shapes: [], anchors: expressAnchors(v) },
    ...fittings.map(paintFitting),
    ...coachBogies(pivot, base, true, bayBogieFrame),
    ...sides.map((side) => expressPart('wall:' + side, wall(v, side))),
    expressPart('interior', interior(v)),
    expressPart('roof', bayRoof(v, wallEnd(v), bavarianCoaches[v].half, green)),
  ];
  cache.set(v, model);
  return model;
}
function windows(v: BayVariant, side: number) {
  const { centers, widths } = bavarianCoaches[v];
  const last = centers.length - 1;
  return centers.map((x, i) => ({
    x: side === 1 ? x : i === last ? x : x + 0.08,
    width:
      side === 1 || i === 0 || i === last
        ? widths[i]
        : Math.min(1.05, widths[i] + 0.36),
    frosted: side === 1 && (i === 0 || i === last),
  }));
}
export function bayEmblem(v: BayVariant) {
  const { half, sill } = bavarianCoaches[v];
  const center = (side: number) => {
    const panes = windows(v, side);
    const middle = Math.floor(panes.length / 2);
    const left = panes[middle - 1],
      right = panes[middle];
    return (left.x + left.width / 2 + right.x - right.width / 2) / 2;
  };
  return {
    mark: 'bayern' as const,
    x: center(1),
    reverseX: center(-1),
    y: half + 0.018,
    z: sill + 0.565,
    height: 0.66,
  };
}
function wall(v: BayVariant, side: number) {
  const { half, sill } = bavarianCoaches[v],
    end = wallEnd(v),
    y = side * half;
  const top = v === 'bay01' ? 3.02 : 3.2;
  const panel = (a: number, b: number, z: number, h: number) =>
    box(a, y - (side > 0 ? 0.09 : 0), z, b - a, 0.09, h, green, 'coachPaint');
  const panes = windows(v, side);
  let cursor = -end;
  const bays = panes.flatMap(({ x, width, frosted }) => {
    const post = panel(cursor, x - width / 2, sill, top - sill);
    cursor = x + width / 2;
    return [post, ...pane(x, width, y, sill, top, frosted)];
  });
  return [
    panel(-end, end, E.floor, sill - E.floor),
    panel(-end, end, top, E.eaves - top),
    ...bays,
    panel(cursor, end, sill, top - sill),
    ...bayPanelLines(panes, end, y, sill, top),
    ...trim(v, side, panes),
  ];
}
function trim(v: BayVariant, side: number, panes: ReturnType<typeof windows>) {
  const end = wallEnd(v),
    y = side * bavarianCoaches[v].half;
  return [
    ...[1.34, E.eaves - 0.055].map((z) =>
      box(-end, y + side * 0.012 - 0.015, z, end * 2, 0.03, 0.032, E.black),
    ),
    ...plates(end, y, panes),
  ];
}
function plates(end: number, y: number, panes: ReturnType<typeof windows>) {
  const side = Math.sign(y),
    half = Math.abs(y);
  return [
    ...sides.map((s) =>
      box(
        s * end - 0.025,
        side * (half - 0.04) - 0.04,
        1.3,
        0.05,
        0.08,
        2.13,
        green,
      ),
    ),
    ...(panes.length === 10 ? [0, 9] : [2, 6]).map((i) =>
      box(
        panes[i].x - 0.51,
        y + side * 0.02 - 0.012,
        1.66,
        1.02,
        0.024,
        0.145,
        0xd3c7a6,
      ),
    ),
  ];
}
export function pane(
  x: number,
  w: number,
  y: number,
  z: number,
  t: number,
  frosted: boolean,
  frameColor = 0x634d34,
) {
  const side = Math.sign(y);
  const [a, b] = [x - w / 2, x + w / 2];
  const at = (u: number, h: number) => p(u, y - side * 0.04, h);
  const frame = (u: number, h: number, width: number, height: number) =>
    box(u, y - side * 0.03 - 0.055, h, width, 0.11, height, frameColor);
  const corners = [at(a, z), at(b, z), at(b, t), at(a, t)];
  const glass = surface(
    side > 0 ? corners.toReversed() : corners,
    frosted ? 0xb6bdb5 : 0x829694,
    frosted ? undefined : 'litGlass',
  );
  return [
    { ...glass, alpha: frosted ? 1 : WAGON_GLASS_ALPHA },
    frame(a, z, 0.045, t - z),
    frame(b - 0.045, z, 0.045, t - z),
    frame(a, z, w, 0.045),
    frame(a, t - 0.055, w, 0.055),
    frame(a, t - 0.2, w, 0.026),
    ...sillDetail(x, w, y, z, t, frameColor),
  ];
}
function sillDetail(
  x: number,
  w: number,
  y: number,
  z: number,
  t: number,
  color: number,
) {
  const a = x - w / 2,
    side = Math.sign(y);
  return [
    ...sides.map((s) => {
      const u = x + s * (w / 2 - 0.04),
        h = y + side * 0.024;
      return surface(
        [p(u, h, t - 0.04), p(u - s * 0.085, h, t - 0.04), p(u, h, t - 0.125)],
        color,
      );
    }),
    box(
      a - 0.045,
      y + side * 0.024 - 0.043,
      z - 0.025,
      w + 0.09,
      0.086,
      0.04,
      0x101112,
    ),
  ];
}
function interior(v: BayVariant) {
  if (v === 'bay11') return thirdClassInterior();
  return bayCompartments(v).flatMap(({ start, end }, i) => {
    return [
      box(start, -0.59, 1.31, 0.04, 1.94, 2.11, 0x795b3e),
      ...sides.flatMap((s) => {
        const edge = s < 0 ? start + 0.05 : end - 0.07,
          color = i < 3 ? 0x803e35 : 0x3e5548;
        return [
          box(edge - (s > 0 ? 0.46 : 0), -0.54, 1.4, 0.46, 1.82, 0.35, color),
          box(edge - (s > 0 ? 0.085 : 0), -0.54, 1.7, 0.085, 1.82, 0.7, color),
        ];
      }),
    ];
  });
}
