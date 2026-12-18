import type { GameState, Network, Point } from '../shared/types';
import { sample } from '../simulation/geometry';
import { locate } from '../simulation/track';
import { workshopGoal, WORKSHOP_EDGE } from '../simulation/workshop-goal';
import { point, project, transform } from './modular/assembly';
import { RAIL_LEVEL } from './track-style';
import { T3_GEOMETRY } from '../shared/t3-geometry';
import { stageAnchor } from './workshop-model';

export function workshopSite(network: Network) {
  const goal = workshopGoal(network);
  if (!goal) return null;
  const pose = sample(
    network.edges[goal.edgeId].geometry,
    goal.distance - T3_GEOMETRY.length / 2,
  );
  const center = point(pose.x, pose.y, RAIL_LEVEL);
  const position = transform(stageAnchor, center, pose.angle);
  return { goal, center, position, angle: pose.angle };
}

export function stageInUse(s: GameState) {
  return s.consists.some(
    (c) =>
      c.service?.kind === 'smokebox' &&
      locate(s.network, c.path, c.head).edgeId === WORKSHOP_EDGE,
  );
}

export function stageHit(s: GameState, p: Point, scale: number) {
  const site = workshopSite(s.network);
  if (!site || stageInUse(s)) return null;
  const pad = 3 / scale;
  for (const [x, y, z, r] of [
    [1.12, -0.22, 0, 0.63],
    [1.12, -0.22, 0.6, 0.63],
    [1.12, -0.22, 1.2, 0.63],
    [0.71, -1.32, 0.3, 0.47],
  ]) {
    const center = project(
      transform(point(x, y, z), site.position, site.angle),
    );
    if (Math.hypot(center.x - p.x, center.y - p.y) <= r + pad) return site.goal;
  }
  return null;
}
