import type { Point, Quay } from '../shared/types';
export const QUAY_LEVEL = 0.46;
export const WATER_LEVEL = -2.2;
export const NORTH_QUAY_LENGTH = 200;
export const WATER_REACH = 4500;
export const QUAY_HEAD = 10;
export function quayWorld(q: Quay, p: Point): Point {
  const c = Math.cos(q.angle),
    s = Math.sin(q.angle);
  return { x: q.start.x + p.x * c - p.y * s, y: q.start.y + p.x * s + p.y * c };
}

export type QuayCrane = {
  distance: number;
  yaw: number;
  span: number;
  period: number;
  phase: number;
  loaded: boolean;
  height: number;
};
