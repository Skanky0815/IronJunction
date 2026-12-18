import { scissors, scissorsRails, stationDiamondRails } from '../slip/scissors';
import type { Network, TrackEdge } from '../../../shared/types';
import { offsetSample } from '../../../simulation/geometry';
import { heightAt, switchHeight } from '../../../simulation/track-height';
import { TRACK_GAUGE } from '../../../simulation/trackwork';
import { point } from '../../modular/assembly';
import type { Part } from '../../modular/assembly';
import { FROG_PROFILE, frogModel } from '../frog-model';
import { railGaps } from '../trackwork';
import type { MapSleeper } from '../map-turnout-sleepers';
import type { SleeperRun } from '../map-sleeper-runs';
import { SLEEPER } from '../sleeper-model';
import { railShapes } from './track3d-shapes';
import { polygonPrism, polylinePrism } from './track3d-prism';
import { compactSleeper } from './track3d-sleepers';
import { slipSwitchIds } from '../slip/slip-map-frame';
import { slipRailParts } from '../slip/slip-map-parts';
import { turnoutJunction } from '../turnout-junction';
import { junctionRailParts } from '../turnout-junction-parts';

const HALF = TRACK_GAUGE / 2;

function visible(length: number, gaps: { low: number; high: number }[]) {
  const ranges: [number, number][] = [];
  let start = 0;
  for (const g of [...gaps].sort((a, b) => a.low - b.low)) {
    if (g.low > start) ranges.push([start, Math.min(g.low, length)]);
    start = Math.max(start, g.high);
  }
  if (start < length) ranges.push([start, length]);
  return ranges.filter(([a, b]) => b - a > 0.02);
}

function edgeRails(n: Network, e: TrackEdge): Part[] {
  return [-HALF, HALF].flatMap((offset) =>
    visible(e.geometry.length, railGaps(n, e, offset, true)).map(
      ([low, high], i) => ({
        id: `rail:${e.id}:${offset}:${i}`,
        origin: point(),
        shapes: railShapes({ geometry: e.geometry, low, high }, offset),
      }),
    ),
  );
}

function frogParts(n: Network): Part[] {
  const slips = slipSwitchIds(n);
  return n.switches
    .filter((sw) => !slips.has(sw.id) && !turnoutJunction(n, sw))
    .map((sw) => {
      const model = frogModel(n, sw);
      return {
        id: `frog:${sw.id}`,
        origin: point(0, 0, switchHeight(n, sw)),
        shapes: [
          ...model.rails.flatMap((rail) =>
            polylinePrism(rail.points, FROG_PROFILE[rail.kind].head),
          ),
          ...polygonPrism(model.nose),
        ],
      };
    });
}

export function networkRailParts(n: Network): Part[] {
  return [
    ...Object.values(n.edges).flatMap((e) => edgeRails(n, e)),
    ...frogParts(n),
    ...junctionRailParts(n),
    ...slipRailParts(n),
    ...stationDiamondRails(n),
    ...scissors(n).map((c) => scissorsRails(c.point, c.id)),
  ];
}

export function runSleeperParts(
  e: TrackEdge,
  runs: SleeperRun[],
  joints: number[],
): Part[] {
  const at = (d: number) => offsetSample(e.geometry, d, 0);
  const plain = runs.flatMap((run) => {
    const first = Math.ceil((run.low - run.origin) / run.spacing - 1e-6),
      last = Math.floor((run.high - run.origin) / run.spacing + 1e-6);
    return Array.from(
      { length: Math.max(0, last - first + 1) },
      (_, i) => run.origin + (first + i) * run.spacing,
    );
  });
  const delta = (SLEEPER.width + SLEEPER.pairGap) / 2,
    paired = joints.flatMap((d) => [d - delta, d + delta]);
  return [...plain, ...paired].map((d, i) => {
    const p = at(d);
    return compactSleeper(
      `sleeper:${e.id}:${i}`,
      point(p.x, p.y, heightAt(e.geometry, d)),
      p.angle,
    );
  });
}

export function turnoutSleeperPart(s: MapSleeper): Part {
  return compactSleeper(
    `turnout-sleeper:${s.id}`,
    point(s.point.x, s.point.y, s.height ?? 0),
    s.yaw,
    s.low,
    s.high,
    s.seats,
  );
}
