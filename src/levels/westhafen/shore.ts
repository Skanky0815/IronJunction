import type { Point } from '../../shared/types';
import { WATER_LEVEL } from '../quay';
import { NORTH_QUAY_LENGTH, QUAY_HEAD, WATER_REACH } from '../quay';
export const smooth = (d: number) => {
  const t = Math.min(1, Math.max(0, d));
  return t * t * (3 - 2 * t);
};

export function eastEdge(y: number) {
  return (
    219 + 11 * Math.sin(y / 36) + 5 * Math.sin(y / 13) + 2 * Math.cos(y / 5)
  );
}

export function outerEdge(x: number, east: boolean) {
  const u = east ? x - 274 : x - NORTH_QUAY_LENGTH;
  const inlet =
    15 * Math.sin(u / 63) + 6 * Math.sin(u / 22) + 2.4 * Math.sin(u / 6.4);
  return east ? -304 + inlet : smooth(u / 55) * (-32 + inlet);
}

export const WESTHAFEN_NORTH = -324;
type At = (x: number, y: number) => Point;
function shoreDistance(x: number, y: number, end: number) {
  const across = eastEdge(y) - x;
  const north = outerEdge(x, true) - y;
  const round = Math.max(0, 36 - Math.abs(across - north));
  const east = Math.max(across, north) + (round * round) / 144;
  const wave = 7 * Math.sin((x - 80) / 19) + 3 * Math.sin((x - 80) / 6);
  const south = end + QUAY_HEAD - y + smooth((x - 80) / 18) * (8 + wave);
  const corner = Math.max(0, 32 - Math.abs(east - south));
  return Math.min(east, south) - (corner * corner) / 128;
}

export function harbourBank(at: At, end: number) {
  const origin = at(0, 0);
  const height = (p: Point) => {
    const x = p.x - origin.x,
      y = p.y - origin.y;
    const d = shoreDistance(x, y, end);
    const natural = smooth((x - 80) / 12);
    const crest =
      natural *
      smooth((18 - d) / 13) *
      (0.55 + 0.29 * Math.sin(y / 11) + 0.23 * Math.cos(x / 8));
    const slope = smooth((7 - d) / (6 + natural * 6));
    return 0.012 + crest - (crest + 0.32 - WATER_LEVEL) * slope;
  };
  const trees = Array.from({ length: 45 }, (_, i) => {
    const y = -269 + i * 10 + 3 * Math.sin(i * 3.1);
    return at(y, -eastEdge(y) + 13 + 5 * Math.sin(i * 2.7));
  });
  const path = Array.from({ length: 54 }, (_, i) => {
    const y = -298 + i * 9.5;
    return at(y, -eastEdge(y) + 21);
  });
  return { height, trees, path, fringe: waterline(at, end) };
}

function waterline(at: At, end: number) {
  const points: Point[] = [];
  for (let x = 274; x > 225; x -= 2) {
    let y = -370;
    while (y < -286 && shoreDistance(x, y, end) > -1.6) y += 0.5;
    points.push(at(y, -x));
  }
  for (let y = -286; y < end - 18; y += 2) {
    let x = eastEdge(y) + 2;
    while (x > 178 && shoreDistance(x, y, end) < -1.6) x -= 0.5;
    points.push(at(y, -x));
  }
  for (
    let x = Math.floor(at(0, 0).x - points[points.length - 1].x);
    x >= 81;
    x -= 2
  ) {
    let y = end - 24;
    while (y < end + 42 && shoreDistance(x, y, end) > -1.6) y += 0.5;
    points.push(at(y, -x));
  }
  return points;
}

export function outerShore(at: At, east: boolean) {
  const origin = at(0, 0),
    sign = east ? -1 : 1;
  const start = east ? 274 : NORTH_QUAY_LENGTH;
  const a = at(east ? -400 : -140, sign * start);
  const b = at(east ? -225 : 68, sign * WATER_REACH);
  const bounds = {
    left: Math.min(a.x, b.x),
    right: Math.max(a.x, b.x),
    top: a.y,
    bottom: b.y,
  };
  const height = (p: Point) => {
    const x = Math.abs(p.x - origin.x);
    const d = outerEdge(x, east) - (p.y - origin.y);
    const crest = smooth((25 - d) / 16) * (0.58 + 0.25 * Math.sin(x / 11));
    return 0.012 + crest - (crest + 0.32 - WATER_LEVEL) * smooth((7 - d) / 12);
  };
  const path = (offset: number) =>
    Array.from({ length: Math.ceil((WATER_REACH - start) / 5) }, (_, i) => {
      const x = start + i * 5;
      return at(outerEdge(x, east) + offset, sign * x);
    });
  const trees = Array.from({ length: 42 }, (_, i) => {
    const x = start + 9 + i * 13 + 4 * Math.sin(i * 3.5);
    return at(outerEdge(x, east) - 16 - 6 * Math.cos(i * 1.7), sign * x);
  });
  return { bounds, height, trees, verge: path(1.7), trail: path(-26) };
}
