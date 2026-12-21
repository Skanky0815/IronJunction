import type { Cubic } from '../../shared/types';
import { circularArc, line } from '../../simulation/geometry';

export const MAIN_TO_HARP = 8;
export const HARP_SPACING = 5;
export const MAIN_Y = 350;
export const WEST_X = 300;
export const EAST_X = 1080;
export const HARP_THETA = Math.atan(1 / 9);
export const HARP_RADIUS = 190;
export const HARP_DX = HARP_RADIUS * Math.sin(HARP_THETA);
export const HARP_DY = HARP_RADIUS * (1 - Math.cos(HARP_THETA));
export const HARP_TANGENT = HARP_RADIUS * Math.tan(HARP_THETA / 2);
export const HARP_SPLIT = HARP_SPACING / Math.tan(HARP_THETA);
export const HARP_OUTER_X =
  WEST_X + HARP_DX + (MAIN_TO_HARP - 2 * HARP_DY) / Math.tan(HARP_THETA);
export const HARP_INNER_X = HARP_OUTER_X + HARP_SPLIT;
export const HARP_OUTER_Y = MAIN_Y - MAIN_TO_HARP + HARP_DY;
export const HARP_INNER_Y = HARP_OUTER_Y - HARP_SPACING;
export const MIRROR_X = WEST_X + EAST_X;

export function reverseCurve(x: number, y: number) {
  return circularArc(
    { x: x + HARP_DX, y: y + HARP_RADIUS * Math.cos(HARP_THETA) },
    HARP_RADIUS,
    -Math.PI / 2 - HARP_THETA,
    HARP_THETA,
  );
}

export function westwardLevel(x: number, y: number) {
  return circularArc(
    { x: x - HARP_DX, y: y + HARP_DY - HARP_RADIUS },
    HARP_RADIUS,
    Math.PI / 2 - HARP_THETA,
    HARP_THETA,
  );
}

export function mirrorEast(segments: Cubic[]) {
  return segments
    .toReversed()
    .map(
      (c) =>
        c.toReversed().map((p) => ({ x: MIRROR_X - p.x, y: p.y })) as Cubic,
    );
}

export function harpEntry(x: number, y: number, run: number) {
  const bendX = x + run,
    bendY = y - run * Math.tan(HARP_THETA);
  return {
    entry: [
      ...(run ? [line({ x, y }, { x: bendX, y: bendY })] : []),
      ...reverseCurve(bendX, bendY),
    ],
    level: { x: bendX + HARP_DX, y: bendY - HARP_DY },
  };
}
