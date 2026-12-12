import { roadCrossingSite } from './road-crossing-site';
import { WORKER_HOUSE_AREA } from './worker-house-sites';
import { CHURCH_AREA, SCHOOL_AREA, SETTLEMENT_AREA } from './settlement-layout';
import { sample } from '../simulation/geometry';
import type { Network, Point } from '../shared/types';
import {
  FIELD_AREAS,
  TOWN_AREA,
  LANDSCAPE_ROADS,
  LANDSCAPE_RIVER,
} from './landscape-layout';
import { VegetationSpace } from './vegetation-space';
import { accessPaths } from './terrain/access-paths';
import { telegraphLines } from './telegraph-line';
import type { VegetationBox } from './vegetation-space';

const YARDS: VegetationBox[] = [
  { left: 300, top: 280, right: 1100, bottom: 440 },
  { left: -610, top: 395, right: -345, bottom: 535 },
  { left: 1460, top: 100, right: 1690, bottom: 225 },
  { left: 1575, top: 425, right: 1835, bottom: 570 },
];
function protectPoint(space: VegetationSpace, p: Point, radius: number) {
  space.add({
    left: p.x - radius,
    right: p.x + radius,
    top: p.y - radius,
    bottom: p.y + radius,
  });
}
const APPROACH_LENGTH = 500;
const APPROACH_CLEARANCE = 75;

function protectApproaches(space: VegetationSpace, network: Network) {
  for (const { position, zone } of network.portals) {
    const { geometry } = network.edges[position.edgeId];
    for (let offset = zone; offset <= zone + APPROACH_LENGTH; offset += 25) {
      const d = position.distance - position.direction * offset;
      if (d < 0 || d > geometry.length) break;
      protectPoint(space, sample(geometry, d), APPROACH_CLEARANCE);
    }
  }
}

export function vegetationExclusions(network: Network) {
  const space = new VegetationSpace();
  const crossing = roadCrossingSite(network);
  if (crossing) protectPoint(space, crossing, 16);
  for (const box of [
    ...FIELD_AREAS,
    TOWN_AREA,
    WORKER_HOUSE_AREA,
    SETTLEMENT_AREA,
    SCHOOL_AREA,
    CHURCH_AREA,
    ...YARDS,
  ])
    space.add(box);
  for (const edge of Object.values(network.edges)) {
    for (let d = 0; d < edge.geometry.length; d += 6)
      protectPoint(space, sample(edge.geometry, d), 9);
    protectPoint(space, sample(edge.geometry, edge.geometry.length), 9);
  }
  for (const box of network.interlockings) protectPoint(space, box.point, 18);
  protectApproaches(space, network);
  protectLines(space, network);
  for (const river of LANDSCAPE_RIVER) protectRiver(space, river);
  return space;
}
function protectLines(space: VegetationSpace, network: Network) {
  const flat = (points: Point[]) => points.flatMap((p) => [p.x, p.y]);
  for (const road of LANDSCAPE_ROADS) protectRoad(space, road);
  for (const line of telegraphLines(network)) protectRoad(space, flat(line));
  for (const path of accessPaths(network))
    protectRoad(space, flat(path.points));
}
function protectRoad(space: VegetationSpace, road: number[]) {
  for (let i = 0; i < road.length - 2; i += 2) {
    const dx = road[i + 2] - road[i],
      dy = road[i + 3] - road[i + 1];
    const count = Math.ceil(Math.hypot(dx, dy) / 6);
    for (let j = 0; j <= count; j++)
      protectPoint(
        space,
        { x: road[i] + (dx * j) / count, y: road[i + 1] + (dy * j) / count },
        10,
      );
  }
}
function protectRiver(space: VegetationSpace, p: number[]) {
  for (let i = 0; i <= 80; i++) {
    const t = i / 80,
      u = 1 - t;
    protectPoint(
      space,
      {
        x:
          u ** 3 * p[0] +
          3 * u ** 2 * t * p[2] +
          3 * u * t ** 2 * p[4] +
          t ** 3 * p[6],
        y:
          u ** 3 * p[1] +
          3 * u ** 2 * t * p[3] +
          3 * u * t ** 2 * p[5] +
          t ** 3 * p[7],
      },
      20,
    );
  }
}
