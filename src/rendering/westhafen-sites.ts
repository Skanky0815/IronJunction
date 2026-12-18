import {
  WEST_CROSSING_X,
  EAST_CROSSING_X,
} from '../test-levels/westhafen-junctions';
import { Y, HALL_AXIS } from '../test-levels/westhafen-layout';
import { insideOutline } from '../simulation/track-height';
import { requestedTestLevel } from '../test-levels/requested';
import { sceneryEnabled } from './scene-mode';
import type { Network, Point, Quay } from '../shared/types';
import { quayWorld } from './harbour-quay-model';

export const WESTHAFEN_LEVEL = 'westhafen-personenbahnhof';
export const WESTHAFEN_NORTH = -162;
export const WESTHAFEN_ROAD_BRIDGE: Point = { x: 627, y: 4 };
export const ROAD_PORTAL = { x: WESTHAFEN_ROAD_BRIDGE.x, y: HALL_AXIS };
export const EAST_ARCH = { x: EAST_CROSSING_X, y: (Y.p1 + Y.p2) / 2 };
export const WEST_TRUSS = { x: WEST_CROSSING_X, y: EAST_ARCH.y };
export const BRIDGE_HALF = 58;
export function steelBridgeGap(p: Point, margin: number) {
  return (
    Math.min(Math.abs(p.x - EAST_ARCH.x), Math.abs(p.x - WEST_TRUSS.x)) <
      BRIDGE_HALF + margin && Math.abs(p.y - EAST_ARCH.y) < 5
  );
}
export const WESTHAFEN_HALL: Point = { x: 81, y: 20.5 };
export const WESTHAFEN_ACCESS = { x: 687, y: 55, spacing: 4.5, width: 6.9 };
export const WESTHAFEN_YARD: Point = { x: 259, y: 75 };

export function stationTerrace(n: Network) {
  const buffer = n.nodes.r2e?.point;
  return (
    buffer && n.levels?.find((level) => insideOutline(level.outline, buffer))
  );
}

export const westhafenScenery = () =>
  [WESTHAFEN_LEVEL, 'westhafen', 'westhafen-umlauf'].includes(
    requestedTestLevel() ?? '',
  ) && sceneryEnabled();

export function westhafenQuayFocus(network: Network, landward = 27) {
  const quay = network.quay;
  return quay ? quayWorld(quay, { x: quay.length / 2, y: -landward }) : null;
}

export function northQuayPoint(quay: Quay, x: number, inland: number) {
  return quayWorld(quay, { x: -inland, y: x });
}
