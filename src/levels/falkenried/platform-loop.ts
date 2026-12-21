import type { Network, TrackGeometry } from '../../shared/types';
import {
  composite,
  line,
  nearest,
  parallelOffset,
} from '../../simulation/geometry';

export const PLATFORM_TRACK = 'g0';
export const PLATFORM_Y = 354;
export const PLATFORM_BOARD_X = { west: 540, east: 640 };
export const PLATFORM_TRACK_Y = 358;
export function addPlatformLoop(n: Network) {
  n.nodes.platformWest = { id: 'platformWest', point: { x: 380, y: 350 } };
  n.nodes.platformEast = { id: 'platformEast', point: { x: 1000, y: 350 } };
  add(n, 'g1w', 'Westkopf · Zufahrt Gleis 1/2', 'a', 'platformWest');
  add(n, 'g1e', 'Ostkopf · Zufahrt Gleis 1/2', 'platformEast', 'd');
  add(n, 'g1', 'Gleis 2 · Durchfahrt', 'platformWest', 'platformEast');
  add(
    n,
    PLATFORM_TRACK,
    'Gleis 1 · Bahnsteig',
    'platformWest',
    'platformEast',
    composite([
      ...parallelOffset({ x: 380, y: 350 }, 0, 120, 8),
      line({ x: 500, y: PLATFORM_TRACK_Y }, { x: 880, y: PLATFORM_TRACK_Y }),
      ...parallelOffset({ x: 880, y: PLATFORM_TRACK_Y }, 0, 120, -8),
    ]),
  );
}
function add(
  n: Network,
  id: string,
  name: string,
  from: string,
  to: string,
  shape?: TrackGeometry,
) {
  n.edges[id] = {
    id,
    name,
    from,
    to,
    speedLimit: 60 / 3.6,
    geometry:
      shape ?? composite([line(n.nodes[from].point, n.nodes[to].point)]),
  };
}
export function platformBoardPosition(
  n: Network,
  edgeId: string,
  direction: 1 | -1,
) {
  const y = edgeId === PLATFORM_TRACK ? PLATFORM_TRACK_Y : 350;
  return {
    edgeId,
    direction,
    distance: nearest(n.edges[edgeId].geometry, {
      x: direction === 1 ? PLATFORM_BOARD_X.east : PLATFORM_BOARD_X.west,
      y,
    }).distance,
  };
}
