import type { Network, Point } from '../../shared/types';
import { sample } from '../../simulation/geometry';
import { coalCraneSites } from '../../simulation/coal-sites';
import { quarryBuilding } from '../quarry-placement';
import { facilities } from '../../levels/catalog';
import type { Yard } from '../../levels/objects';
import { objectSite } from '../object-placement';

import { RAIL_LEVEL } from '../track-style';
import { BALLAST } from '../tracks/track3d/track3d-profile';
import { memoByNetwork } from '../tracks/track3d/track3d-network-memo';
import {
  coalFootprint,
  QUARRY_PLANT_GROUND,
  SAWMILL_GROUND,
} from '../yard-grounds';
import { rectOutline } from '../yard-grounds';
import type { GroundRect } from '../yard-grounds';
import { insidePolygon, segmentDistance } from './terrain-weights';

export const YARD_TOP = RAIL_LEVEL + BALLAST.surface + 0.008;
export const YARD_EDGE = 3;
const TRACK_SIDE = 4.5;
const MARGIN = 2.5;
type Plateau = { outline: Point[]; box: [number, number, number, number] };

function corners(rects: GroundRect[], site: Point & { angle: number }) {
  return rects.flatMap((rect) => rectOutline(rect, site));
}
function trackSides(n: Network, edgeId: string, low = 0, high = Infinity) {
  const edge = n.edges[edgeId];
  if (!edge) return [];
  const points: Point[] = [],
    end = Math.min(high, edge.geometry.length);
  for (let d = low; d <= end; d += 4) {
    const p = sample(edge.geometry, d),
      ox = -Math.sin(p.angle) * TRACK_SIDE,
      oy = Math.cos(p.angle) * TRACK_SIDE;
    points.push({ x: p.x + ox, y: p.y + oy }, { x: p.x - ox, y: p.y - oy });
  }
  return points;
}

export function convexHull(points: Point[]) {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y),
    cross = (o: Point, a: Point, b: Point) =>
      (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x),
    half = (list: Point[]) => {
      const out: Point[] = [];
      for (const p of list) {
        while (
          out.length >= 2 &&
          cross(out[out.length - 2], out[out.length - 1], p) <= 0
        )
          out.pop();
        out.push(p);
      }
      return out.slice(0, -1);
    };
  return [...half(sorted), ...half([...sorted].reverse())];
}

function expand(hull: Point[], margin: number): Point[] {
  const cx = hull.reduce((t, p) => t + p.x, 0) / hull.length,
    cy = hull.reduce((t, p) => t + p.y, 0) / hull.length;
  return hull.map((p) => {
    const d = Math.hypot(p.x - cx, p.y - cy) || 1;
    return {
      x: p.x + ((p.x - cx) / d) * margin,
      y: p.y + ((p.y - cy) / d) * margin,
    };
  });
}

function plateau(points: Point[]): Plateau {
  const outline = expand(convexHull(points), MARGIN),
    xs = outline.map((p) => p.x),
    ys = outline.map((p) => p.y),
    r = YARD_EDGE;
  return {
    outline,
    box: [
      Math.min(...xs) - r,
      Math.min(...ys) - r,
      Math.max(...xs) + r,
      Math.max(...ys) + r,
    ],
  };
}

function facilityPoints(n: Network, yard: Yard) {
  switch (yard.facility) {
    case 'coaling': {
      const site = coalCraneSites(n).find((c) => c.id === yard.crane);
      return site
        ? corners(coalFootprint(site.bunkerOffset), {
            ...site.ground,
            angle: site.restAngle,
          })
        : [];
    }
    case 'quarry': {
      const site = quarryBuilding(n, yard.building);
      return site ? corners(QUARRY_PLANT_GROUND, site) : [];
    }
    case 'sawmill': {
      const site = objectSite(n, 'sawmill', yard.building);
      return site ? corners(SAWMILL_GROUND, site) : [];
    }
    default:
      return [];
  }
}
function yardPoints(n: Network, yard: Yard) {
  const tracks = yard.tracks.flatMap(({ edge, last, maxX }) => {
    const g = n.edges[edge]?.geometry;
    if (!g) return [];
    const low = last === undefined ? 0 : Math.max(0, g.length - last);
    return trackSides(n, edge, low, g.length).filter(
      (p) => maxX === undefined || p.x < maxX,
    );
  });
  return [...(yard.apron ?? []), ...tracks, ...facilityPoints(n, yard)];
}
export const yardPlateaus = memoByNetwork((n: Network): Plateau[] =>
  (facilities(n)?.yards ?? []).flatMap((yard) => {
    const points = yardPoints(n, yard);
    if (points.length < 3) return [];
    const result = plateau(points);
    return result.outline.length >= 3 ? [result] : [];
  }),
);
function edgeDistance(outline: Point[], p: Point) {
  let best = Infinity;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++)
    best = Math.min(best, segmentDistance(p, outline[j], outline[i]));
  return best;
}

export function plateauHeight(n: Network, p: Point) {
  let height = 0;
  for (const { outline, box } of yardPlateaus(n)) {
    if (p.x < box[0] || p.x > box[2] || p.y < box[1] || p.y > box[3]) continue;
    if (insidePolygon(p, outline)) return YARD_TOP;
    const d = edgeDistance(outline, p);
    if (d < YARD_EDGE)
      height = Math.max(height, YARD_TOP * (1 - d / YARD_EDGE));
  }
  return height;
}

export function outsidePlateaus(n: Network) {
  const plateaus = yardPlateaus(n);
  return (shape: { points: Point[] }) =>
    !plateaus.some(({ outline }) =>
      shape.points.every((p) => insidePolygon(p, outline)),
    );
}
