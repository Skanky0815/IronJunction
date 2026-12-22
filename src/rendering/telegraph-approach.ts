import type { Network, Point } from '../shared/types';
import type { TelegraphPole } from './telegraph-line';
import { nearestSample, trackHits } from './terrain/track-index';
import { freeCrossing } from './line-clearance';
import { wireRoadCover } from './wire-road-ducts';

function sameSide(
  n: Network,
  roof: Point,
  end: TelegraphPole,
  spacing: number,
) {
  if (trackHits(n, roof, end).length) return null;
  const count = Math.ceil(Math.hypot(end.x - roof.x, end.y - roof.y) / spacing);
  const poles: TelegraphPole[] = Array.from({ length: count }, (_, i) => ({
    x: roof.x + ((end.x - roof.x) * (i + 1)) / count,
    y: roof.y + ((end.y - roof.y) * (i + 1)) / count,
    angle: end.angle,
  }));
  return poles.every((p) => nearestSample(n, p).gap > 8 && !wireRoadCover(n)(p))
    ? poles
    : null;
}

function crossToRoof(
  n: Network,
  roof: Point,
  p: TelegraphPole,
  spacing: number,
) {
  const { angle } = nearestSample(n, p).sample;
  const x = -Math.sin(angle),
    y = Math.cos(angle);
  const side = Math.sign((roof.x - p.x) * x + (roof.y - p.y) * y);
  for (let d = Math.ceil(spacing * 0.62); d <= spacing; d += 2) {
    const q = { x: p.x + x * side * d, y: p.y + y * side * d, angle: p.angle };
    if (!freeCrossing(n, p, q)) continue;
    const approach = sameSide(n, roof, q, spacing);
    if (approach) return approach;
  }
  return null;
}

export function approachPoles(
  n: Network,
  roof: Point,
  line: TelegraphPole[],
  spacing: number,
) {
  if (!trackHits(n, roof, line[0]).length) return line;
  for (let i = 0; i < line.length; i++) {
    const approach = crossToRoof(n, roof, line[i], spacing);
    if (approach) return [...approach, ...line.slice(i)];
  }
  return null;
}

function alternateSpan(
  n: Network,
  a: TelegraphPole,
  b: TelegraphPole,
  spacing: number,
) {
  const hit = trackHits(n, a, b, true)[0];
  if (!hit) return [];
  const x = Math.cos(hit.angle),
    y = Math.sin(hit.angle);
  for (let step = 3; step <= spacing; step += 3)
    for (const d of [step, -step]) {
      const poles = [a, b].map((p) => ({
        ...p,
        rack: undefined,
        x: p.x + x * d,
        y: p.y + y * d,
      }));
      if (poles.some((p) => nearestSample(n, p).gap < 8 || wireRoadCover(n)(p)))
        continue;
      if (
        freeCrossing(n, a, poles[0], false) &&
        freeCrossing(n, poles[0], poles[1], false) &&
        freeCrossing(n, poles[1], b, false)
      )
        return poles;
    }
  return null;
}

function turnAngle(a: Point, p: Point, b: Point) {
  const u = Math.atan2(p.y - a.y, p.x - a.x),
    v = Math.atan2(b.y - p.y, b.x - p.x);
  return Math.atan2(Math.sin(u) + Math.sin(v), Math.cos(u) + Math.cos(v));
}

export function clearSpans(n: Network, line: TelegraphPole[], spacing: number) {
  const result: TelegraphPole[][] = [];
  let current: TelegraphPole[] = [];
  for (const p of line) {
    const last = current.at(-1);
    if (last && !freeCrossing(n, last, p, false)) {
      const via = alternateSpan(n, last, p, spacing);
      if (via) current.push(...via);
      else {
        result.push(current);
        current = [];
      }
    }
    current.push(p);
  }
  result.push(current);
  return result.map((poles) =>
    poles.map((p, i) => {
      const previous = poles[i - 1] ?? p.rack?.origin,
        next = poles[i + 1];
      return previous && next
        ? { ...p, angle: turnAngle(previous, p, next) }
        : p;
    }),
  );
}
