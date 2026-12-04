import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
export type ConveyorConnection = {
  visibleFrom?: Vec3;
  visibleTo?: Vec3;
  legs?: number[];
};
export type Belt = {
  from: Vec3;
  to: Vec3;
  width: number;
  supportBase: number;
  legs: number[];
  coverFrom?: number;
  coverTo?: number;
};
export function beltPoint(b: Belt, t: number, side = 0, z = 0) {
  const dx = b.to.x - b.from.x,
    dy = b.to.y - b.from.y,
    d = Math.hypot(dx, dy);
  return point(
    b.from.x + dx * t - (dy / d) * side,
    b.from.y + dy * t + (dx / d) * side,
    b.from.z + (b.to.z - b.from.z) * t + z,
  );
}
