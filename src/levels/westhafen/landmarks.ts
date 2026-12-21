import type { Point, Quay } from '../../shared/types';
import { quayWorld } from '../quay';
import { YARD_ORIGIN } from './stock-displays';
import {
  WEST_CROSSING_X,
  BRANCH_CROSSING_X,
  EAST_CROSSING_X,
} from './junctions';
import { Y } from './layout';
export const WESTHAFEN_ROAD_BRIDGE: Point = { x: 627, y: 4 };
export const ROAD_PORTAL = { x: WESTHAFEN_ROAD_BRIDGE.x, y: (Y.p1 + Y.p3) / 2 };
export const EAST_ARCH = { x: EAST_CROSSING_X, y: (Y.p1 + Y.p2) / 2 };
export const WEST_TRUSS = { x: WEST_CROSSING_X, y: EAST_ARCH.y };
export const BRANCH_TRUSS = { x: BRANCH_CROSSING_X, y: Y.branch };
export const WESTHAFEN_ACCESS = {
  x: 687,
  y: Y.g1,
  spacing: Y.g1 - Y.g5,
  width: 6.9,
};
export const WESTHAFEN_YARD: Point = YARD_ORIGIN;

export function northQuayPoint(quay: Quay, x: number, inland: number) {
  return quayWorld(quay, { x: -inland, y: x });
}

export const BRIDGE_HALF = 58;
export function streetLevel(x: number, y: number) {
  if (y >= -10) return 0;
  const arc = 22 * (Math.PI / 2);
  const distance =
    x <= -22
      ? arc - 22 - x
      : y >= -30
        ? -y - 30
        : 22 * Math.atan2(-30 - y, x + 22);
  return 6 * Math.min(1, (distance + 20) / (arc + 85));
}
