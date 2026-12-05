import type { SleeperRun } from './tracks/map-sleeper-runs';
import type { Network, Point } from '../shared/types';
import { offsetSample } from '../simulation/geometry';
import { mapTurnoutSleepers } from './tracks/map-turnout-sleepers';
import { sleeperBandBoundaries } from './tracks/map-sleeper-boundaries';
import { ordinarySleeperRuns } from './tracks/map-sleeper-runs';
import { SLEEPER } from './tracks/sleeper-model';
import {
  mapSlips,
  slipFootprint,
  slipSwitchIds,
  slipToWorld,
  slipYaw,
} from './tracks/slip/slip-map-frame';
import { junctionTimbers } from './tracks/slip/junction-model';

export type SleeperFootprint = {
  point: Point;
  yaw: number;
  half: number;
  low: number;
  high: number;
};

function slipFootprints(n: Network): SleeperFootprint[] {
  return mapSlips(n).flatMap((m) =>
    junctionTimbers(m.model).map((t) => {
      const [low, high] = [m.mirror * t.low, m.mirror * t.high].sort(
        (a, b) => a - b,
      );
      return {
        point: slipToWorld(m, t.origin),
        yaw: slipYaw(m, t.yaw),
        half: SLEEPER.width / 2,
        low,
        high,
      };
    }),
  );
}

export function wireSleeperFootprints(n: Network): SleeperFootprint[] {
  const slips = slipSwitchIds(n);
  const plans = new Map(
    n.switches
      .filter((sw) => !slips.has(sw.id))
      .map((sw) => [sw.id, mapTurnoutSleepers(n, sw)]),
  );
  const limits = sleeperBandBoundaries(n, plans);
  const result = [
    ...[...plans.values()].flat().map((s) => ({
      point: s.point,
      yaw: s.yaw,
      half: SLEEPER.width / 2,
      low: s.low,
      high: s.high,
    })),
    ...slipFootprints(n),
  ];
  for (const edge of Object.values(n.edges))
    result.push(...edgeFootprints(n, edge, limits[edge.id]));
  return result;
}

function edgeFootprints(
  n: Network,
  edge: Network['edges'][string],
  limits: { low: number; high: number }[],
) {
  const excluded = [
    ...limits,
    ...slipFootprint(n, edge.id).map(([low, high]) => ({ low, high })),
  ];
  const layout = ordinarySleeperRuns(edge.geometry.length, excluded),
    shift = (SLEEPER.width + SLEEPER.pairGap) / 2;
  return [
    ...layout.runs.flatMap((run) => runFootprints(edge.geometry, run)),
    ...layout.joints.flatMap((d) =>
      [-shift, shift].map((delta) =>
        ordinaryFootprint(edge.geometry, d + delta, SLEEPER.width / 2),
      ),
    ),
  ];
}

function ordinaryFootprint(
  geometry: Network['edges'][string]['geometry'],
  distance: number,
  half: number,
) {
  const p = offsetSample(geometry, distance, 0);
  return {
    point: p,
    yaw: p.angle,
    half,
    low: -SLEEPER.length / 2,
    high: SLEEPER.length / 2,
  };
}

export function sleeperBlocksCrossing(
  s: SleeperFootprint,
  x: number,
  low: number,
  high: number,
) {
  const c = Math.cos(s.yaw),
    d = Math.sin(s.yaw);
  const at = (y: number) => [
    (x - s.point.x) * c + (y - s.point.y) * d,
    -(x - s.point.x) * d + (y - s.point.y) * c,
  ];
  const a = at(low),
    b = at(high);
  const bounds = [
    [-s.half - 0.15, s.half + 0.15],
    [s.low - 0.15, s.high + 0.15],
  ];
  return clipSleeper(a, b, bounds);
}

const DUCT_HALF = 0.13;

export function sleeperBlocksSegment(s: SleeperFootprint, p: Point, q: Point) {
  const c = Math.cos(s.yaw),
    d = Math.sin(s.yaw);
  const at = (v: Point) => [
    (v.x - s.point.x) * c + (v.y - s.point.y) * d,
    -(v.x - s.point.x) * d + (v.y - s.point.y) * c,
  ];
  return clipSleeper(at(p), at(q), [
    [-s.half - DUCT_HALF, s.half + DUCT_HALF],
    [s.low - 0.15, s.high + 0.15],
  ]);
}

function clipSleeper(a: number[], b: number[], bounds: number[][]) {
  let enter = 0,
    exit = 1;
  for (const axis of [0, 1]) {
    const delta = b[axis] - a[axis];
    if (Math.abs(delta) < 1e-8) {
      if (a[axis] < bounds[axis][0] || a[axis] > bounds[axis][1]) return false;
      continue;
    }
    const t = bounds[axis]
      .map((v) => (v - a[axis]) / delta)
      .sort((a, b) => a - b);
    enter = Math.max(enter, t[0]);
    exit = Math.min(exit, t[1]);
    if (enter > exit) return false;
  }
  return true;
}

function runFootprints(
  geometry: Network['edges'][string]['geometry'],
  run: SleeperRun,
) {
  const half = (SLEEPER.width * run.spacing) / SLEEPER.spacing / 2;
  const first = Math.ceil((run.low - half - run.origin) / run.spacing - 0.5);
  const result: SleeperFootprint[] = [];
  for (let i = first; ; i++) {
    const d = run.origin + (i + 0.5) * run.spacing;
    if (d > run.high + half) break;
    result.push(ordinaryFootprint(geometry, d, half));
  }
  return result;
}
