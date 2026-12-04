import { point } from '../modular/assembly';
import type { Vec3 } from '../modular/assembly';
import { WIRE_HEIGHTS } from './wire-transmission-model';

export const TENSIONER_POSITIONS = [
  point(-0.6, 2.7, -0.08),
  point(-2.8, 1.55, -0.08),
] as const;
export const TENSIONER_YAW = Math.PI / 2;
export const TENSIONER_RADIUS = 0.15;
export const TENSIONER_UPPER = point(0, -0.25, 1.15);

function arc(x: number, y: number, z: number, start: number, sweep: number) {
  return Array.from({ length: 17 }, (_, i) => {
    const a = start + (sweep * i) / 16;
    return point(
      x,
      y + Math.cos(a) * TENSIONER_RADIUS,
      z + Math.sin(a) * TENSIONER_RADIUS,
    );
  });
}

export function tensionerWirePath(index: number): Vec3[] {
  const height = WIRE_HEIGHTS[index] + 0.08;
  const entry = point(0, -1.5, height);
  const dy = entry.y - TENSIONER_UPPER.y;
  const dz = entry.z - TENSIONER_UPPER.z;
  const angle =
    Math.atan2(dz, dy) -
    Math.acos(TENSIONER_RADIUS / Math.hypot(dy, dz)) +
    2 * Math.PI;
  return [
    entry,
    ...arc(0, TENSIONER_UPPER.y, TENSIONER_UPPER.z, angle, -angle),
    ...arc(0, 0.05, height + TENSIONER_RADIUS, Math.PI, Math.PI / 2),
    point(0, 0.9, height),
    point(0, 1.6, height),
  ];
}

export function tensionerRollers(index: number) {
  const z = WIRE_HEIGHTS[index] + 0.08 + TENSIONER_RADIUS;
  return [point(0, TENSIONER_UPPER.y, TENSIONER_UPPER.z), point(0, 0.05, z)];
}
