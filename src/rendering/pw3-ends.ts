import { pw3FrontAccess } from './pw3-front-access';
import { pw3HighEndFittings, pw3LowEndFittings } from './pw3-end-fittings';
import {
  portholeCorners,
  pw3Porthole,
  PW3_PORTHOLE_OPENING,
} from './pw3-porthole';
import { endWallWithOpening } from './wagon-glass';
import { pw3RearAccess } from './pw3-rear-access';
import { box } from './platform-primitives';
import { PW3, pw3Part } from './pw3-spec';

export function pw3Ends() {
  return [
    pw3RearAccess(),
    pw3FrontAccess(),
    pw3HighEndFittings(),
    pw3LowEndFittings(),
    pw3Porthole(),
    ...[-1, 1].map((end) =>
      pw3Part(`end-wall:${end}`, [
        ...endWall(end),
        ...(end > 0 ? tailHolders(end) : []),
      ]),
    ),
  ];
}
function endWall(end: number) {
  const x = end * PW3.end,
    top = end < 0 ? PW3.cabEaves : PW3.eaves;
  return [
    ...endPanels(end, top),
    ...[-1.2, -0.45, 0.45, 1.16].map((y) =>
      box(
        x + end * 0.055 - 0.02,
        y,
        PW3.floor,
        0.04,
        0.04,
        top - PW3.floor,
        PW3.trim,
      ),
    ),
  ];
}
function tailHolders(end: number) {
  const x = end * PW3.end;
  return [-1, 1].map((side) =>
    box(
      x + end * 0.1 - 0.04,
      side * 1.22 - 0.045,
      3.14,
      0.08,
      0.09,
      0.09,
      PW3.iron,
    ),
  );
}

function endPanels(end: number, top: number) {
  const wall = {
    at: end * PW3.end - 0.04,
    depth: 0.08,
    from: -1.4,
    to: 1.4,
    bottom: PW3.floor,
    top,
    color: PW3.paint,
    material: 'coachPaint' as const,
  };
  if (end > 0) return endWallWithOpening(wall, []);
  return [
    ...endWallWithOpening(wall, PW3_PORTHOLE_OPENING),
    ...portholeCorners(wall.at),
  ];
}
