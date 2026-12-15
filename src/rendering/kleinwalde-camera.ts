import type { Point, TrackGeometry } from '../shared/types';
import { nearest, sample } from '../simulation/geometry';

export const KLEINWALDE_SPAN = 230;

export function kleinwaldeCenter(
  line: TrackGeometry,
  center: Point,
  radius: number,
) {
  const end = sample(line, line.length);
  const position =
    center.x < end.x ? nearest(line, center).distance : line.length;
  const anchor =
    position < line.length
      ? sample(line, Math.max(position, Math.max(0, radius - 20)))
      : { x: Math.min(400, center.x), y: end.y };
  const village = Math.max(0, Math.min(1, (anchor.x + 40) / 140));
  const margin = 124 + 42 * village;
  const dx = center.x - anchor.x,
    dy = center.y - anchor.y;
  const distance = Math.hypot(dx, dy);
  const allowance = Math.min(34 + 40 * village, Math.max(0, margin - radius));
  if (distance <= allowance) return center;
  return {
    x: anchor.x + (dx * allowance) / distance,
    y: anchor.y + (dy * allowance) / distance,
  };
}
