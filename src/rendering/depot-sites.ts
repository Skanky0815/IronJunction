import type { Point } from '../shared/types';
import { SHED_HALF_LENGTH, SHED_HALF_WIDTH } from './engine-shed-layout';

export const ENGINE_SHED_SITE = { x: 72.5, y: 367.25, angle: 0 };
export const WATER_TOWER_SITE = {
  x: 96,
  y: 395.5,
  angle: (200 * Math.PI) / 180,
};

export function insideEngineShed(p: Point) {
  const dx = p.x - ENGINE_SHED_SITE.x,
    dy = p.y - ENGINE_SHED_SITE.y,
    c = Math.cos(ENGINE_SHED_SITE.angle),
    s = Math.sin(ENGINE_SHED_SITE.angle);
  return (
    Math.abs(dx * c + dy * s) < SHED_HALF_LENGTH &&
    Math.abs(-dx * s + dy * c) < SHED_HALF_WIDTH
  );
}

export const DEPOT_APRON: Point[] = [
  { x: 50, y: 355 },
  { x: 106, y: 355 },
  { x: 126, y: 372 },
  { x: 126, y: 402 },
  { x: 50, y: 402 },
];
