import type { Point } from '../shared/types';

export const SCENERY_FRAMES = {
  interlocking: { x: 106, y: 166, width: 1271, height: 724 },
  sawmill: { x: 108, y: 126, width: 1845, height: 547 },
  quarry: { x: 71, y: 113, width: 1949, height: 540 },
};

export function interlockingBounds(center: Point) {
  const frame = SCENERY_FRAMES.interlocking;
  const scale = Math.min(12 / frame.width, 8 / frame.height);
  const width = frame.width * scale,
    height = frame.height * scale;
  return { x: center.x - width / 2, y: center.y - height / 2, width, height };
}

export function containsInterlocking(center: Point, p: Point) {
  const b = interlockingBounds(center);
  return (
    p.x >= b.x && p.x <= b.x + b.width && p.y >= b.y && p.y <= b.y + b.height
  );
}
