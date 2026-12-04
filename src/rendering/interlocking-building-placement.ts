import type { Interlocking, Point } from '../shared/types';
import {
  blockPostBounds,
  blockPostPlacement,
  blockPostWirePoint,
} from './block-post-placement';
import {
  signalBoxBounds,
  signalBoxPlacement,
  signalBoxWirePoint,
} from './signal-box-placement';

export const interlockingBuildingBounds = (box: Interlocking) =>
  blockPostBounds(box) ?? signalBoxBounds(box);
export const interlockingBuildingPlacement = (box: Interlocking) =>
  blockPostPlacement(box) ?? signalBoxPlacement(box);
export const interlockingWirePoint = (box: Interlocking) =>
  blockPostWirePoint(box) ?? signalBoxWirePoint(box);

export function containsInterlockingBuilding(box: Interlocking, p: Point) {
  const bounds = interlockingBuildingBounds(box);
  return (
    !!bounds &&
    p.x >= bounds.x &&
    p.x <= bounds.x + bounds.width &&
    p.y >= bounds.y &&
    p.y <= bounds.y + bounds.height
  );
}

export function interlockingNameplatePoint(box: Interlocking): Point {
  const p = interlockingBuildingPlacement(box);
  return p ? { x: p.x, y: p.y + 3.2 } : { x: box.point.x, y: box.point.y + 5 };
}

export function interlockingFocusPoint(box: Interlocking): Point {
  const bounds = interlockingBuildingBounds(box);
  return bounds
    ? { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }
    : box.point;
}
