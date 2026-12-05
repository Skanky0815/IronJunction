import type { Network, Point } from '../../../shared/types';
import { offsetSample } from '../../../simulation/geometry';
import { point } from '../../modular/assembly';
import type { Surface } from '../../modular/assembly';
import { surface } from '../../platform-primitives';
import { trackBedPlan } from '../track-bed-model';
import type { BedStrip } from '../track-bed-model';
import { BALLAST, BED_FILL } from './track3d-profile';

const REACH = 12;
const STEP = 2;
const cache = new WeakMap<Network, Point[][]>();

type Track = {
  strip: BedStrip;
  points: Point[];
  box: [number, number, number, number];
};

function tracksOf(strips: BedStrip[]): Track[] {
  const r = BALLAST.crest.sand;
  return strips.map((strip) => {
    const count = Math.max(1, Math.ceil(strip.high - strip.low)),
      points = Array.from({ length: count + 1 }, (_, i) =>
        offsetSample(
          strip.geometry,
          strip.low + ((strip.high - strip.low) * i) / count,
          0,
        ),
      ),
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

function nearOther(tracks: Track[], own: BedStrip, p: Point) {
  const crest = BALLAST.crest.sand - 0.05;
  return tracks.some(({ strip, points, box: [x0, y0, x1, y1] }) => {
    if (strip === own || p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1)
      return false;
    return points.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < crest);
  });
}

function reach(tracks: Track[], own: BedStrip, d: number, side: number) {
  for (let o = BALLAST.crest.sand + 0.5; o <= REACH; o += 0.5)
    if (nearOther(tracks, own, offsetSample(own.geometry, d, side * o)))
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

export function stationFills(n: Network): Point[][] {
  const known = cache.get(n);
  if (known) return known;
  const strips = trackBedPlan(n).filter(
      (s) => s.alpha >= 1 && s.kind === 'sand',
    ),
    tracks = tracksOf(strips),
    fills = strips.flatMap((own) => stripFills(tracks, own));
  cache.set(n, fills);
  return fills;
}

const upward = (quad: Point[]) => {
  const area = quad.reduce((sum, p, i) => {
    const q = quad[(i + 1) % quad.length];
    return sum + p.x * q.y - q.x * p.y;
  }, 0);
  return area >= 0 ? quad : [...quad].reverse();
};

export function stationFillShapes(n: Network): Surface[] {
  const z = BALLAST.surface - 0.012;
  return stationFills(n).map((quad) =>
    surface(
      upward(quad).map((p) => point(p.x, p.y, z)),
      BED_FILL.sand,
      'trackSand',
    ),
  );
}

const boxes = new WeakMap<Point[][], [number, number, number, number][]>();

function fillBoxes(fills: Point[][]) {
  let known = boxes.get(fills);
  if (!known) {
    known = fills.map((q) => [
      Math.min(...q.map((p) => p.x)),
      Math.min(...q.map((p) => p.y)),
      Math.max(...q.map((p) => p.x)),
      Math.max(...q.map((p) => p.y)),
    ]);
    boxes.set(fills, known);
  }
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
    box = fillBoxes(fills);
  return fills.some((quad, i) => {
    const [x0, y0, x1, y1] = box[i];
    return p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 && inQuad(quad, p);
  });
}
