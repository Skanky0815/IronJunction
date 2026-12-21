import type { Point, TrackGeometry } from '../shared/types';
import { nearest, sample } from '../simulation/geometry';

import type { ApproachView } from '../levels/terrain';

export function approachCenter(
  view: ApproachView,
  line: TrackGeometry,
  center: Point,
  radius: number,
) {
  const end = sample(line, line.length);
  const sign = view.limit >= end.x ? 1 : -1;
  const position =
    sign * (center.x - end.x) < 0
      ? nearest(line, center).distance
      : line.length;
  const anchor =
    position < line.length
      ? sample(line, Math.max(position, Math.max(0, radius - view.inset)))
      : { x: sign * Math.min(sign * view.limit, sign * center.x), y: end.y };
  const village = Math.max(
    0,
    Math.min(1, (sign * (anchor.x - view.start)) / view.transition),
  );
  const margin = view.margin + view.extraMargin * village;

  const allowance = Math.min(
    view.shift + view.extraShift * village,
    Math.max(0, margin - radius),
  );
  return limitCenter(center, anchor, allowance);
}
function limitCenter(center: Point, anchor: Point, allowance: number) {
  const dx = center.x - anchor.x,
    dy = center.y - anchor.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= allowance) return center;
  return {
    x: anchor.x + (dx * allowance) / distance,
    y: anchor.y + (dy * allowance) / distance,
  };
}
