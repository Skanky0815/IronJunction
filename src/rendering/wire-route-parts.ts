import type { Network } from '../shared/types';
import { edgeLines } from './terrain/track-index';
import { segmentDistance } from './terrain/terrain-weights';
import { SLEEPER } from './tracks/sleeper-model';
import { wireRoadCover } from './wire-road-ducts';
import { point, placeAssembly } from './modular/assembly';
import type { Part, PlacedPart, Vec3 } from './modular/assembly';

import type { WireRun } from './wire-route-model';
import {
  COVER_HALF,
  wireCornerCover,
  wireGuideAt,
} from './tracks/wire-transmission-parts';
import { tensionerAssembly } from './tracks/wire-tensioner-kit';
import { wireTensionerSite } from './wire-route-strands';

export function wireTensionerParts(run: WireRun) {
  return run.bank
    ? [0, 1].flatMap((strand) =>
        component(
          tensionerAssembly(0, point(), strand),
          wireTensionerSite(run, strand),
          run.bankYaw,
          `${run.id}:tensioner:${strand}`,
        ),
      )
    : [];
}

type Corner = { point: Vec3; yaw: number; turn: number };
const MIN_TURN = (4 * Math.PI) / 180;
const SMALL_TURN = (25 * Math.PI) / 180;
const MIN_SPACING = 5;
const SQUARE_TURN = (60 * Math.PI) / 180;

function cornerAt(
  points: { x: number; y: number }[],
  i: number,
): Corner | null {
  const [a, p, b] = [points[i - 1], points[i], points[i + 1]],
    u = Math.atan2(p.y - a.y, p.x - a.x),
    v = Math.atan2(b.y - p.y, b.x - p.x),
    turn = Math.abs(Math.atan2(Math.sin(v - u), Math.cos(v - u)));
  if (turn < MIN_TURN) return null;
  return {
    point: point(p.x, p.y),
    yaw:
      turn >= SQUARE_TURN
        ? u
        : Math.atan2(Math.sin(u) + Math.sin(v), Math.cos(u) + Math.cos(v)),
    turn,
  };
}

function spaced(corners: [string, Corner][]) {
  const kept: [string, Corner][] = [];
  for (const entry of corners.sort((a, b) => b[1].turn - a[1].turn)) {
    const p = entry[1].point;
    if (
      !kept.some(
        ([, k]) => Math.hypot(k.point.x - p.x, k.point.y - p.y) < MIN_SPACING,
      )
    )
      kept.push(entry);
  }
  return kept;
}

function aboveSleepers(n: Network, c: Corner) {
  const radius = SLEEPER.length / 2 + COVER_HALF * Math.SQRT2;
  const { x, y } = c.point;
  for (const { points, box } of edgeLines(n)) {
    if (
      x < box[0] - radius ||
      x > box[2] + radius ||
      y < box[1] - radius ||
      y > box[3] + radius
    )
      continue;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i];
      const d = segmentDistance(c.point, a, b);
      if (d > radius) continue;
      const angle = c.yaw - Math.atan2(b.y - a.y, b.x - a.x);
      const reach =
        COVER_HALF * (Math.abs(Math.cos(angle)) + Math.abs(Math.sin(angle)));
      if (d < SLEEPER.length / 2 + reach) return true;
    }
  }
  return false;
}

export function wireCornerParts(runs: WireRun[], n: Network) {
  const road = wireRoadCover(n);
  const corners = new Map<string, Corner>();
  for (const run of runs) {
    const last = run.points.length - (run.kind === 'signal' ? 2 : 1);
    for (let i = 1; i < last; i++) {
      const c = cornerAt(run.points, i),
        key = `${run.points[i].x.toFixed(3)}:${run.points[i].y.toFixed(3)}`;
      if (c && !road(c.point) && !corners.has(key) && !aboveSleepers(n, c))
        corners.set(key, c);
    }
  }
  const kept = spaced([...corners]);
  return kept.flatMap(([key, c]) =>
    c.turn < SMALL_TURN
      ? component(
          wireGuideAt(0, point(), 0, 0),
          c.point,
          c.yaw,
          `deflect:${key}`,
        )
      : component([wireCornerCover()], c.point, c.yaw, `corner:${key}`),
  );
}

export function component(
  parts: Part[],
  origin: Vec3,
  yaw: number,
  id: string,
): PlacedPart[] {
  const root = `wire:${id}`;
  return placeAssembly(
    {
      id: root,
      parts: [
        { id: root, origin, yaw, shapes: [] },
        ...parts.map((p) => ({
          ...p,
          id: `${root}:${p.id}`,
          parent: p.parent ? `${root}:${p.parent}` : root,
        })),
      ],
    },
    {},
  );
}
