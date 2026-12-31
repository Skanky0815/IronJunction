import { memoByNetwork } from './tracks/track3d/track3d-network-memo';
import type { Network, Point } from '../shared/types';
import { sample } from '../simulation/geometry';
import { hasLoadingSite, loadingZone } from '../simulation/loading-zones';
import { levelObjects } from './object-placement';
import { roadPlan } from './road-plan';
import { CROSSING_SHOULDER } from './road-crossing-ramps';
import { accessPaths } from './terrain/access-paths';
import { segmentDistance } from './terrain/terrain-weights';
import type { WireBundle } from './wire-bundles';
import { coveredIntervals, type Covered } from './wire-route-segments';

const LOADING_LANE = 2.6;
const LOADING_RADIUS = 1;

function spanOf(a: Point, b: Point, radius: number) {
  return {
    a,
    b,
    radius,
    left: Math.min(a.x, b.x) - radius,
    right: Math.max(a.x, b.x) + radius,
    top: Math.min(a.y, b.y) - radius,
    bottom: Math.max(a.y, b.y) + radius,
  };
}

function roadSpans(network: Network) {
  const roads = [
    ...roadPlan(network).routes,
    ...accessPaths(network).filter((p) => p.width > 2),
  ];
  return roads.flatMap(({ points, width }) =>
    points
      .slice(1)
      .map((b, i) =>
        spanOf(points[i], b, width / 2 + CROSSING_SHOULDER + 0.65),
      ),
  );
}

function bunkerSpans(network: Network) {
  return levelObjects(network).flatMap((obj) => {
    const track = obj.kind === 'ramp' && obj.bunker?.track;
    if (!track || !hasLoadingSite(network, track)) return [];
    const { low, high, side } = loadingZone(network, track);
    const at = (distance: number) => {
      const p = sample(network.edges[track].geometry, distance);
      return {
        x: p.x - Math.sin(p.angle) * LOADING_LANE * side,
        y: p.y + Math.cos(p.angle) * LOADING_LANE * side,
      };
    };
    return [spanOf(at(low), at(high), LOADING_RADIUS)];
  });
}

export const wireRoadCover = memoByNetwork((network: Network): Covered => {
  const spans = [...roadSpans(network), ...bunkerSpans(network)];
  return (p: Point) =>
    spans.some(
      (s) =>
        p.x >= s.left &&
        p.x <= s.right &&
        p.y >= s.top &&
        p.y <= s.bottom &&
        segmentDistance(p, s.a, s.b) <= s.radius,
    );
});

const LID_LENGTH = 0.8;

function sectionOf(bundle: WireBundle, start: number, end: number): WireBundle {
  const { a, yaw } = bundle;
  const at = (d: number) => ({
    x: a.x + Math.cos(yaw) * d,
    y: a.y + Math.sin(yaw) * d,
  });
  return { ...bundle, a: at(start), b: at(end), length: end - start };
}

function splitAtRoad(bundle: WireBundle, road: Covered): WireBundle[] {
  const { a, b, length } = bundle;
  const crossings = coveredIntervals(a, b, road);
  if (!crossings.length) return [bundle];
  const cuts = new Set([0, length]);
  for (const { low, high } of crossings) {
    cuts
      .add(Math.max(0, low - LID_LENGTH))
      .add(low)
      .add(high)
      .add(Math.min(length, high + LID_LENGTH));
  }
  const sorted = [...cuts].sort((x, y) => x - y);
  return sorted.slice(1).flatMap((end, i) => {
    const start = sorted[i],
      middle = (start + end) / 2;
    if (end - start < 0.01) return [];
    const inside = (margin: number) =>
      crossings.some(
        ({ low, high }) => middle >= low - margin && middle <= high + margin,
      );
    const section = sectionOf(bundle, start, end);
    if (inside(LID_LENGTH)) section.kind = 'duct';
    if (inside(0)) section.buried = true;
    return [section];
  });
}

export function roadDucts(bundles: WireBundle[], road: Covered) {
  return bundles.flatMap((bundle) => splitAtRoad(bundle, road));
}
