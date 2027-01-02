import { networkLevel } from '../../levels/catalog';
import type { Network, Point } from '../../shared/types';
import { sample } from '../../simulation/geometry';
import { coalCraneSites, coalDeliveryZone } from '../../simulation/coal-sites';
import { yardPlateaus } from './yard-plateaus';
import { interlockingBuildingPlacement } from '../interlocking-building-placement';
import { signalBoxGroundRects } from '../signal-box-drawing';

import { BLOCK_POST_GROUND, coalFootprint, rectOutline } from '../yard-grounds';
import type { TerrainBounds, TerrainLayout } from './terrain-weights';

type Rect = { x: number; y: number; w: number; h: number };
type Place = { x: number; y: number; angle: number };
export type Yards = Pick<TerrainLayout, 'areas' | 'spots' | 'paths'>;

const DETAIL_MARGIN = 14;

export { rectOutline };
const sandRects = (rects: Rect[], place: Place) =>
  rects.map((r) => ({
    kind: 'track' as const,
    outline: rectOutline(r, place),
  }));

function buildingYards(network: Network) {
  return [
    ...yardPlateaus(network).map(({ outline }) => ({
      kind: 'track' as const,
      outline,
    })),
    ...network.interlockings.flatMap((box) => interlockingYard(network, box)),
    ...(networkLevel(network)?.map.sandGround ?? []).map((outline) => ({
      kind: 'track' as const,
      outline,
    })),
  ];
}

function interlockingYard(n: Network, box: Network['interlockings'][number]) {
  const p = interlockingBuildingPlacement(n, box);
  return sandRects(
    p.kind === 'block-post'
      ? BLOCK_POST_GROUND
      : signalBoxGroundRects(p.variant),
    p,
  );
}
function trackSpan(
  network: Network,
  edgeId: string,
  low: number,
  high: number,
) {
  const points: Point[] = [];
  const end = Math.min(high, network.edges[edgeId].geometry.length);
  for (let d = Math.max(0, low); d <= end; d += 2)
    points.push(sample(network.edges[edgeId].geometry, d));
  return points;
}

function deliveryPaths(n: Network) {
  const loading = networkLevel(n)?.loading;
  if (!loading) return [];
  return Object.entries(loading).flatMap(([edge, plan]) => {
    if (plan?.bounds.kind !== 'crane' || !n.edges[edge]) return [];
    const zone = coalDeliveryZone(n, edge);
    return [coalPath(trackSpan(n, edge, zone.low, zone.high), 5, 0.75)];
  });
}
function coalYard(
  network: Network,
  site: ReturnType<typeof coalCraneSites>[number],
): Yards {
  const place = { ...site.ground, angle: site.restAngle },
    footprint = coalFootprint(site.bunkerOffset),
    core = rectOutline(footprint[0], place),
    center = {
      x: core.reduce((t, p) => t + p.x, 0) / 4,
      y: core.reduce((t, p) => t + p.y, 0) / 4,
    };
  return {
    areas: footprint.map((r) => ({
      kind: 'coal' as const,
      outline: rectOutline(r, place),
    })),
    spots: [{ kind: 'coal', ...center, radius: 12, strength: 0.6 }],
    paths: [
      coalPath(
        trackSpan(network, site.edgeId, site.distance - 14, site.distance + 14),
        3.6,
        0.55,
      ),
    ],
  };
}

const coalPath = (points: Point[], width: number, strength: number) => ({
  kind: 'coal' as const,
  points,
  width,
  strength,
});

export function mapYards(network: Network): Yards {
  const coal = coalCraneSites(network).map((site) => coalYard(network, site));
  return {
    areas: [...buildingYards(network), ...coal.flatMap((y) => y.areas)],
    spots: coal.flatMap((y) => y.spots),
    paths: [...deliveryPaths(network), ...coal.flatMap((y) => y.paths)],
  };
}

function boundsOf(points: Point[]): TerrainBounds {
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  return {
    left: Math.min(...xs) - DETAIL_MARGIN,
    top: Math.min(...ys) - DETAIL_MARGIN,
    right: Math.max(...xs) + DETAIL_MARGIN,
    bottom: Math.max(...ys) + DETAIL_MARGIN,
  };
}

const overlaps = (a: TerrainBounds, b: TerrainBounds) =>
  a.left <= b.right &&
  b.left <= a.right &&
  a.top <= b.bottom &&
  b.top <= a.bottom;

export function mergeBounds(boxes: TerrainBounds[]): TerrainBounds[] {
  const merged: TerrainBounds[] = [];
  for (let box of boxes) {
    for (let i = merged.length - 1; i >= 0; i--)
      if (overlaps(merged[i], box)) {
        const m = merged.splice(i, 1)[0];
        box = {
          left: Math.min(m.left, box.left),
          top: Math.min(m.top, box.top),
          right: Math.max(m.right, box.right),
          bottom: Math.max(m.bottom, box.bottom),
        };
      }
    merged.push(box);
  }
  return merged.length === boxes.length ? merged : mergeBounds(merged);
}

const PATH_STEP = 30;

export function pathDetails(paths: { points: Point[] }[]) {
  return paths.flatMap(({ points }) => joinStrips(pathSegments(points)));
}

function pathSegments(points: Point[]) {
  return points.slice(1).flatMap((b, i) => {
    const a = points[i],
      count = Math.max(
        1,
        Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / PATH_STEP),
      );
    const at = (k: number) => ({
      x: a.x + ((b.x - a.x) * k) / count,
      y: a.y + ((b.y - a.y) * k) / count,
    });
    return Array.from({ length: count }, (_, k) =>
      boundsOf([at(k), at(k + 1)]),
    );
  });
}

const PATH_STRIP = 40;
function joinStrips(boxes: TerrainBounds[]) {
  const joined: TerrainBounds[] = [];
  for (const box of boxes) {
    const last = joined.at(-1);
    const union = last && {
      left: Math.min(last.left, box.left),
      top: Math.min(last.top, box.top),
      right: Math.max(last.right, box.right),
      bottom: Math.max(last.bottom, box.bottom),
    };
    if (
      union &&
      Math.min(union.right - union.left, union.bottom - union.top) <= PATH_STRIP
    )
      joined[joined.length - 1] = union;
    else joined.push(box);
  }
  return joined;
}

export function yardDetails(yards: Yards) {
  return mergeBounds([
    ...yards.areas.map((a) => boundsOf(a.outline)),
    ...yards.paths.map((p) => boundsOf(p.points)),
    ...yards.spots.map((s) => boundsOf([s])),
  ]);
}
