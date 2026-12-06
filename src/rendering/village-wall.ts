import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { ROOF_TILES, tiledSlope } from './village-roof';

type Shape = Part['shapes'][number];
export const WHITE_WALL = 0xece8dc;
const PLASTER_CAP = 0xdcd6c8;
const RISE = 0.18;

export type Footprint = {
  x: number;
  y: number;
  w: number;
  d: number;
  z: number;
};
export type Outward = [number, number];
export type WallSpec = { height: number; thickness: number; outward?: Outward };

function frame(f: Footprint, [ox, oy]: Outward) {
  const alongX = ox === 0,
    length = alongX ? f.w : f.d,
    depth = alongX ? f.d : f.w,
    outer = alongX ? (oy > 0 ? f.y + f.d : f.y) : ox > 0 ? f.x + f.w : f.x,
    sign = alongX ? -Math.sign(oy) : -Math.sign(ox);
  return (s: number, u: number, z: number): Vec3 =>
    alongX
      ? point(f.x + s * length, outer + sign * u * depth, z)
      : point(outer + sign * u * depth, f.y + s * length, z);
}

export function monoCoping(f: Footprint, outward: Outward): Shape[] {
  const at = frame(f, outward),
    low = f.z,
    high = f.z + RISE,
    tile = (points: Vec3[]) => surface(points, ROOF_TILES[1], 'hutRoof');
  return [
    ...tiledSlope(
      [at(0, 0, low), at(1, 0, low)],
      [at(0, 1, high), at(1, 1, high)],
      2,
    ),
    tile([at(0, 1, low), at(1, 1, low), at(1, 1, high), at(0, 1, high)]),
    ...[0, 1].map((s) => tile([at(s, 0, low), at(s, 1, low), at(s, 1, high)])),
  ];
}

function cap(f: Footprint, outward?: Outward): Shape[] {
  if (outward) return monoCoping(f, outward);
  return [box(f.x, f.y, f.z, f.w, f.d, 0.1, PLASTER_CAP, 'hutPlaster')];
}

export function whiteWall(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  { height, thickness: t, outward }: WallSpec,
): Shape[] {
  const w = Math.abs(x1 - x0) + t,
    d = Math.abs(y1 - y0) + t,
    x = Math.min(x0, x1) - t / 2,
    y = Math.min(y0, y1) - t / 2;
  return [
    box(x, y, 0, w, d, height, WHITE_WALL, 'hutPlaster'),
    ...cap(
      { x: x - 0.08, y: y - 0.08, w: w + 0.16, d: d + 0.16, z: height },
      outward,
    ),
  ];
}

export function wallPier(
  x: number,
  y: number,
  height: number,
  size = 0.7,
  outward?: Outward,
): Shape[] {
  const h = size / 2,
    c = h + 0.07;
  return [
    box(x - h, y - h, 0, size, size, height, WHITE_WALL, 'hutPlaster'),
    ...cap({ x: x - c, y: y - c, w: 2 * c, d: 2 * c, z: height }, outward),
  ];
}
