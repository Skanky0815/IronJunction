import type { Point } from '../shared/types';
export type GroundRect = { x: number; y: number; w: number; h: number };

export function coalFootprint(offset: Point = { x: 0, y: 0 }): GroundRect[] {
  return [
    { x: -8.3 + offset.x, y: -6.8 + offset.y, w: 7.6, h: 6.2 },
    { x: -0.9, y: -5.1, w: 3.8, h: 1.8 },
    { x: -0.7, y: -0.7, w: 1.4, h: 1.4 },
  ];
}
export const QUARRY_PLANT_GROUND: GroundRect[] = [
  { x: -30.5, y: -19, w: 62, h: 15 },
  { x: -9, y: -6, w: 18, h: 2 },
];
export const SAWMILL_GROUND: GroundRect[] = [
  { x: -39.5, y: -7.7, w: 77.5, h: 17.5 },
];
export const BLOCK_POST_GROUND: GroundRect[] = [
  { x: -2.35, y: -2.1, w: 4.7, h: 4.8 },
];

export function rectOutline(
  r: GroundRect,
  { x, y, angle }: Point & { angle: number },
): Point[] {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return [
    [r.x, r.y],
    [r.x + r.w, r.y],
    [r.x + r.w, r.y + r.h],
    [r.x, r.y + r.h],
  ].map(([px, py]) => ({ x: x + px * c - py * s, y: y + px * s + py * c }));
}
