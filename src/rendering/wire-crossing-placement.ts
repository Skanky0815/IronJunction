import type { Point } from '../shared/types';
import { point } from './modular/assembly';
import { wireLineIntersection } from './wire-route-segments';
import { sleeperBlocksCrossing } from './wire-sleeper-clearance';
import type { SleeperFootprint } from './wire-sleeper-clearance';

type Band = { low: number; high: number; x: number };

export function fitWireDrop(
  a: Point,
  b: Point,
  tracks: Point[][],
  sleepers: SleeperFootprint[],
): Point[] {
  const length = Math.abs(b.y - a.y),
    direction = b.y >= a.y ? 1 : -1;
  const bands = crossingBands(a, b, tracks);
  if (!bands.length) return [a, b];
  const result: Point[] = [a];
  bands.forEach((band, i) =>
    result.push(
      ...crossingStep(
        a,
        direction,
        band,
        bands[i - 1],
        result.at(-1)!,
        sleepers,
      ),
    ),
  );
  result.push(point(result.at(-1)!.x, a.y + direction * length), b);
  return result;
}

function crossingBands(a: Point, b: Point, tracks: Point[][]): Band[] {
  const length = Math.abs(b.y - a.y),
    hits: number[] = [];
  for (const track of tracks)
    for (let i = 1; i < track.length; i++) {
      const hit = wireLineIntersection(a, b, track[i - 1], track[i]);
      if (hit) hits.push(hit.t * length);
    }
  const bands: Band[] = [];
  for (const distance of hits.sort((x, y) => x - y)) {
    const low = Math.max(0, distance - 1.9),
      high = Math.min(length, distance + 1.9);
    const previous = bands.at(-1);
    if (previous && low <= previous.high + 0.1)
      previous.high = Math.max(previous.high, high);
    else bands.push({ low, high, x: a.x });
  }
  return bands;
}

function chooseGap(
  preferred: number,
  a: number,
  b: number,
  sleepers: SleeperFootprint[],
) {
  const low = Math.min(a, b),
    high = Math.max(a, b);
  const nearby = sleepers.filter(
    (s) =>
      Math.abs(s.point.x - preferred) < 14 &&
      s.point.y + Math.max(Math.abs(s.low), Math.abs(s.high)) + 1 > low &&
      s.point.y - Math.max(Math.abs(s.low), Math.abs(s.high)) - 1 < high,
  );
  for (let i = 0; i <= 240; i++)
    for (const direction of i ? [-1, 1] : [1]) {
      const x = preferred + direction * i * 0.025;
      if (!nearby.some((s) => sleeperBlocksCrossing(s, x, low, high))) return x;
    }
  return preferred;
}

function crossingStep(
  a: Point,
  direction: number,
  band: Band,
  previous: Band | undefined,
  last: Point,
  sleepers: SleeperFootprint[],
) {
  const position = previous
    ? (previous.high + band.low) / 2
    : Math.max(0, band.low - 0.2);
  const y = a.y + direction * position;
  const x = chooseGap(
    a.x,
    a.y + direction * band.low,
    a.y + direction * band.high,
    sleepers,
  );
  return [point(last.x, y), point(x, y), point(x, a.y + direction * band.high)];
}
