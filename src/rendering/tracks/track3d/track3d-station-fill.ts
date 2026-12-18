import { groundLevel, heightAt } from '../../../simulation/track-height';
import type { Network, Point } from '../../../shared/types';
import { offsetSample } from '../../../simulation/geometry';
import { point } from '../../modular/assembly';
import type { Surface } from '../../modular/assembly';
import { surface } from '../../platform-primitives';
import { trackBedPlan } from '../track-bed-model';
import type { BedStrip } from '../track-bed-model';
import { BALLAST, BED_FILL } from './track3d-profile';
import { networkMemo } from './track3d-network-memo';

const REACH = 12;
const STEP = 2;

type Track = {
  strip: BedStrip;
  points: (Point & { height: number })[];
  box: [number, number, number, number];
};

function tracksOf(strips: BedStrip[]): Track[] {
  const r = BALLAST.crest.sand;
  return strips.map((strip) => {
    const count = Math.max(1, Math.ceil(strip.high - strip.low)),
      points = Array.from({ length: count + 1 }, (_, i) => {
        const d = strip.low + ((strip.high - strip.low) * i) / count;
        return {
          ...offsetSample(strip.geometry, d, 0),
          height: heightAt(strip.geometry, d),
        };
      }),
      xs = points.map((p) => p.x),
      ys = points.map((p) => p.y);
    return {
      strip,
      points,
      box: [
        Math.min(...xs) - r,
        Math.min(...ys) - r,
        Math.max(...xs) + r,
        Math.max(...ys) + r,
      ],
    };
  });
}

function nearOther(tracks: Track[], own: BedStrip, p: Point, height: number) {
  const crest = BALLAST.crest.sand - 0.05;
  return tracks.some(({ strip, points, box: [x0, y0, x1, y1] }) => {
    if (strip === own || p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1)
      return false;
    return points.some(
      (q) =>
        Math.abs(q.height - height) < 0.3 &&
        Math.hypot(q.x - p.x, q.y - p.y) < crest,
    );
  });
}

function reach(tracks: Track[], own: BedStrip, d: number, side: number) {
  const height = heightAt(own.geometry, d);
  for (let o = BALLAST.crest.sand + 0.5; o <= REACH; o += 0.5)
    if (nearOther(tracks, own, offsetSample(own.geometry, d, side * o), height))
      return o;
  return null;
}

function stripFills(tracks: Track[], own: BedStrip): Point[][] {
  const crest = BALLAST.crest.sand,
    ds = Array.from(
      { length: Math.max(1, Math.ceil((own.high - own.low) / STEP)) + 1 },
      (_, i) => Math.min(own.high, own.low + i * STEP),
    );
  return [1, -1].flatMap((side) => {
    const hits = ds.map((d) => reach(tracks, own, d, side));
    return ds.slice(1).flatMap((d, i) => {
      const a = hits[i],
        b = hits[i + 1];
      if (a === null || b === null) return [];
      const at = (dist: number, o: number) =>
        offsetSample(own.geometry, dist, side * o);
      return [[at(ds[i], crest), at(d, crest), at(d, b), at(ds[i], a)]];
    });
  });
}

export const stationFills = networkMemo((n: Network): Point[][] => {
  const strips = trackBedPlan(n).filter(
      (s) => s.alpha >= 1 && s.kind === 'sand',
    ),
    tracks = tracksOf(strips),
    fills = strips.flatMap((own) => stripFills(tracks, own));
  if (n.edges.kwRamp)
    fills.push(
      [
        { x: 300, y: 1 },
        { x: 374, y: 1 },
        { x: 365, y: 16 },
        { x: 300, y: 16 },
      ],
      [
        { x: 285, y: 16 },
        { x: 350, y: 16 },
        { x: 350, y: 26 },
        { x: 285, y: 24 },
      ],
    );
  return fills;
});

const upward = (quad: Point[]) => {
  const area = quad.reduce((sum, p, i) => {
    const q = quad[(i + 1) % quad.length];
    return sum + p.x * q.y - q.x * p.y;
  }, 0);
  return area >= 0 ? quad : [...quad].reverse();
};

export function stationFillShapes(n: Network): Surface[] {
  const z = BALLAST.surface - 0.012;
  return stationFills(n).map((quad) => {
    const base = groundLevel(n, quad[0]);
    return surface(
      upward(quad).map((p) => point(p.x, p.y, z + base)),
      BED_FILL.sand,
      'trackSand',
    );
  });
}

const CELL = 8;
type Box = [number, number, number, number];
const indexes = new WeakMap<Point[][], Map<string, number[]>>();
const cellKey = (x: number, y: number) =>
  `${Math.floor(x / CELL)}:${Math.floor(y / CELL)}`;

function boxOf(quad: Point[]): Box {
  const xs = quad.map((p) => p.x),
    ys = quad.map((p) => p.y);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

function fillIndex(fills: Point[][]) {
  let known = indexes.get(fills);
  if (known) return known;
  known = new Map();
  fills.forEach((quad, i) => {
    const [x0, y0, x1, y1] = boxOf(quad);
    for (let x = Math.floor(x0 / CELL); x <= Math.floor(x1 / CELL); x++)
      for (let y = Math.floor(y0 / CELL); y <= Math.floor(y1 / CELL); y++) {
        const key = `${x}:${y}`;
        known.set(key, [...(known.get(key) ?? []), i]);
      }
  });
  indexes.set(fills, known);
  return known;
}

function inQuad(quad: Point[], p: Point) {
  let hit = false;
  for (let i = 0, j = quad.length - 1; i < quad.length; j = i++)
    if (
      quad[i].y > p.y !== quad[j].y > p.y &&
      p.x <
        ((quad[j].x - quad[i].x) * (p.y - quad[i].y)) /
          (quad[j].y - quad[i].y) +
          quad[i].x
    )
      hit = !hit;
  return hit;
}

export function insideFill(n: Network, p: Point) {
  const fills = stationFills(n),
    candidates = fillIndex(fills).get(cellKey(p.x, p.y)) ?? [];
  return candidates.some((i) => inQuad(fills[i], p));
}
