import type { Vec3, Tube } from './modular/assembly';
import { tube } from './platform-primitives';

const ratio = 0.65;
export function flatRod(a: Vec3, b: Vec3, height: number, color: number): Tube {
  return { ...tube(a, b, height, color), flatRatio: ratio };
}

export function rodChain(points: Vec3[], color: number, height: number) {
  return points.slice(1).map((b, i) => flatRod(points[i], b, height, color));
}

export function linedRod(
  a: Vec3,
  b: Vec3,
  side: number,
  r: number,
  steel: number,
  lining: number,
  stripe = 0.3,
) {
  const face = (p: Vec3) => ({ ...p, y: p.y + side * r * ratio });
  return [
    flatRod(a, b, r, steel),
    { ...tube(face(a), face(b), r * stripe, lining), flatRatio: 0.16 },
  ];
}
