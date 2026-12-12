import { hasQuarry } from './world-view-facilities';
import type { Network, Point } from '../shared/types';
import { landscapeRoadPaths } from './landscape-layout';
import { CROSSING_SHOULDER } from './road-crossing-ramps';
import { accessPaths } from './terrain/access-paths';
import { segmentDistance } from './terrain/terrain-weights';
import { networkMemo } from './tracks/track3d/track3d-network-memo';
import type { WireBundle } from './wire-bundles';
import { coveredIntervals, type Covered } from './wire-route-segments';

function roadSpans(network: Network) {
  const roads = [
    ...landscapeRoadPaths(),
    ...accessPaths(network).filter((p) => p.width > 2),
  ];
  return roads.flatMap(({ points, width }) =>
    points.slice(1).map((b, i) => {
      const a = points[i],
        radius = width / 2 + CROSSING_SHOULDER + 0.65;
      return {
        a,
        b,
        radius,
        left: Math.min(a.x, b.x) - radius,
        right: Math.max(a.x, b.x) + radius,
        top: Math.min(a.y, b.y) - radius,
        bottom: Math.max(a.y, b.y) + radius,
      };
    }),
  );
}

export const wireRoadCover = networkMemo((network: Network): Covered => {
  if (!hasQuarry(network)) return () => false;
  const spans = roadSpans(network);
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
