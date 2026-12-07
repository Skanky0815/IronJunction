import type { Point } from '../shared/types';
import type { Part } from './modular/assembly';
import { point } from './modular/assembly';
import { surface } from './platform-primitives';
import { RAIL_LEVEL } from './track-style';

export const CROSSING_HALF_SPAN = 1.9;
export const CROSSING_SURFACE_LEVEL = RAIL_LEVEL - 0.015;
export const CROSSING_RAMP_RUN = 12;
export const CROSSING_SHOULDER = 2;

export function crossingRampHeight(p: Point, width: number) {
  const t = Math.max(
    0,
    Math.min(1, (Math.abs(p.y) - CROSSING_HALF_SPAN) / CROSSING_RAMP_RUN),
  );
  const edge = Math.max(
    0,
    Math.min(
      1,
      (width / 2 + 0.4 + CROSSING_SHOULDER - Math.abs(p.x)) / CROSSING_SHOULDER,
    ),
  );
  return CROSSING_SURFACE_LEVEL * (1 - t) * edge;
}

export function crossingRampParts(width = 5): Part[] {
  return [-1, 1].map((side) => ({
    id: `crossing:ramp:${side}`,
    origin: point(),
    shapes: rampSurfaces(width, side),
  }));
}

function rampSurfaces(width: number, side: number) {
  const half = width / 2 + 0.4;
  const xs = [-half - CROSSING_SHOULDER, -half, half, half + CROSSING_SHOULDER];
  const y0 = side * CROSSING_HALF_SPAN,
    y1 = side * (CROSSING_HALF_SPAN + CROSSING_RAMP_RUN);
  const at = (x: number, y: number) =>
    point(x, y, crossingRampHeight({ x, y }, width));
  return xs
    .slice(1)
    .map((x, i) =>
      surface(
        [at(xs[i], y0), at(x, y0), at(x, y1), at(xs[i], y1)],
        0xa39a81,
        'platformGravel',
      ),
    );
}
