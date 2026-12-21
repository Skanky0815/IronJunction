import { riverOuter, terrainRivers } from './terrain/river-layout';
import { roadPlan } from './road-plan';
import { roadCrossings } from './road-crossing-site';
import { networkLevel } from '../levels/catalog';
import { sample } from '../simulation/geometry';
import type { Network, Point } from '../shared/types';
import { VegetationSpace } from './vegetation-space';
import { accessPaths } from './terrain/access-paths';
import { telegraphLines } from './telegraph-line';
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
  for (const { site, second } of roadCrossings(network)) {
    protectPoint(space, site, 16);
    if (second) protectPoint(space, second, 16);
  }
  const plan = networkLevel(network)?.map.scenery;
  for (const box of plan?.clearings ?? []) space.add(box);
  for (const edge of Object.values(network.edges)) {
    for (let d = 0; d < edge.geometry.length; d += 6)
      protectPoint(space, sample(edge.geometry, d), 9);
    protectPoint(space, sample(edge.geometry, edge.geometry.length), 9);
  }
  for (const box of network.interlockings) protectPoint(space, box.point, 18);
  protectApproaches(space, network);
  protectLines(space, network);
  for (const { river, samples } of terrainRivers(network)) {
    const gap = riverOuter(river) + 2;
    for (const p of samples) protectPoint(space, p, gap);
  }
  return space;
}
function protectLines(space: VegetationSpace, network: Network) {
  const flat = (points: Point[]) => points.flatMap((p) => [p.x, p.y]);
  for (const road of roadPlan(network).routes)
    protectRoad(space, flat(road.points));
  for (const line of telegraphLines(network)) protectRoad(space, flat(line));
  for (const path of accessPaths(network))
    protectRoad(space, flat(path.points));
}
function protectRoad(space: VegetationSpace, road: number[]) {
  for (let i = 0; i < road.length - 2; i += 2) {
    const dx = road[i + 2] - road[i],
      dy = road[i + 3] - road[i + 1];
    const count = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 6));
    for (let j = 0; j <= count; j++)
      protectPoint(
        space,
        { x: road[i] + (dx * j) / count, y: road[i + 1] + (dy * j) / count },
        10,
      );
  }
}
