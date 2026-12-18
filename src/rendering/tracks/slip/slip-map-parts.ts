import { switchHeight } from '../../../simulation/track-height';
import type { Network, Point } from '../../../shared/types';
import { point } from '../../modular/assembly';
import type { MaterialKind, Part, Surface, Vec3 } from '../../modular/assembly';
import { surface } from '../../platform-primitives';
import {
  RAIL_COLORS,
  RAIL_PROFILE,
  RAIL_TOP,
} from '../track3d/track3d-profile';
import { compactSleeper } from '../track3d/track3d-sleepers';
import { mapSlips, slipToWorld, slipYaw } from './slip-map-frame';
import type { MapSlip } from './slip-map-frame';
import { junctionTimbers } from './junction-model';

type Colors = { top: number; side: number; material?: MaterialKind };
const RAIL: Colors = {
  top: RAIL_COLORS.head,
  side: RAIL_COLORS.web,
  material: 'platformIron',
};

type ToWorld = (p: Point) => Point;
const identity: ToWorld = (p) => p;

function rows(toWorld: ToWorld, outline: Point[], every: number) {
  const k = outline.length / 2,
    pick = Array.from({ length: k }, (_, i) => i).filter(
      (i) => i % every === 0 || i === k - 1,
    );
  return pick.map((i) => ({
    left: toWorld(outline[i]),
    right: toWorld(outline[outline.length - 1 - i]),
  }));
}

function upward(a: Vec3, b: Vec3, c: Vec3, d: Vec3) {
  const cross = (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x);
  return cross >= 0 ? [a, b, c, d] : [d, c, b, a];
}

function stripFaces(
  r: ReturnType<typeof rows>,
  colors: Colors,
  depth: number,
): Surface[] {
  const top = (p: Point) => point(p.x, p.y, RAIL_TOP),
    low = (p: Point) => point(p.x, p.y, RAIL_TOP - depth),
    wall = (a: Point, b: Point): Surface => ({
      ...surface([top(a), top(b), low(b), low(a)], colors.side),
      detail: 1,
    });
  return [
    ...r.slice(1).flatMap((b, i) => {
      const a = r[i];
      return [
        surface(
          upward(top(a.left), top(b.left), top(b.right), top(a.right)),
          colors.top,
          colors.material,
        ),
        wall(a.left, b.left),
        wall(a.right, b.right),
      ];
    }),
    ...[r[0], r[r.length - 1]].map((x) => wall(x.left, x.right)),
  ];
}

export function outlineStrip(
  outline: Point[],
  colors = RAIL,
  depth = RAIL_PROFILE.height,
  every = 4,
  toWorld = identity,
): Surface[] {
  return stripFaces(rows(toWorld, outline, every), colors, depth);
}

export function slipStrip(
  m: MapSlip,
  outline: Point[],
  colors = RAIL,
  depth = RAIL_PROFILE.height,
  every = 4,
): Surface[] {
  return outlineStrip(outline, colors, depth, every, (p) => slipToWorld(m, p));
}

function profileParts(m: MapSlip, z: number): Part[] {
  return m.model.profiles.map((profile, i) => ({
    id: `slip:${m.id}:profile:${i}`,
    origin: point(0, 0, z),
    shapes: slipStrip(m, profile.outline),
  }));
}

function sleeperParts(m: MapSlip, z: number): Part[] {
  return junctionTimbers(m.model).map((t) => {
    const at = slipToWorld(m, t.origin),
      flip = (v: number) => m.mirror * v,
      seats = t.seats.map(flip),
      [low, high] = [flip(t.low), flip(t.high)].sort((a, b) => a - b);
    return compactSleeper(
      `slip:${m.id}:sleeper:${t.id}`,
      point(at.x, at.y, z),
      slipYaw(m, t.yaw),
      low,
      high,
      seats,
    );
  });
}

export const slipRailParts = (n: Network) =>
  mapSlips(n).flatMap((m) => profileParts(m, switchHeight(n, m.s1)));
export const slipSleeperParts = (n: Network) =>
  mapSlips(n).flatMap((m) => sleeperParts(m, switchHeight(n, m.s1)));
