import { heightAt } from '../simulation/track-height';
import { smokeboxSpans, smokeboxSpan } from '../simulation/service-spans';
import type { GameState, Network, Point } from '../shared/types';
import { sample } from '../simulation/geometry';
import { locate } from '../simulation/track';
import { workshopGoal } from '../simulation/workshop-goal';
import { point, project, transform } from './modular/assembly';
import { RAIL_LEVEL } from './track-style';
import { T3_GEOMETRY } from '../shared/t3-geometry';
import { stageAnchor } from './workshop-model';

export function workshopSites(n: Network) {
  return smokeboxSpans(n).flatMap((span) => workshopSite(n, span.edgeId) ?? []);
}
export function workshopSite(network: Network, edgeId?: string) {
  const goal = workshopGoal(network, edgeId);
  if (!goal) return null;
  const pose = sample(
    network.edges[goal.edgeId].geometry,
    goal.distance - T3_GEOMETRY.length / 2,
  );
  const center = point(
    pose.x,
    pose.y,
    RAIL_LEVEL + heightAt(network.edges[goal.edgeId].geometry, goal.distance),
  );
  const position = transform(stageAnchor, center, pose.angle);
  return { goal, center, position, angle: pose.angle };
}

export function stageInUse(s: GameState, edgeId?: string) {
  const span = smokeboxSpan(s.network, edgeId);
  if (!span) return false;
  return s.consists.some(
    (c) =>
      c.service?.kind === 'smokebox' &&
      locate(s.network, c.path, c.head).edgeId === span.edgeId,
  );
}

export function stageHit(s: GameState, p: Point, scale: number) {
  for (const site of workshopSites(s.network)) {
    if (stageInUse(s, site.goal.edgeId)) continue;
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
      if (Math.hypot(center.x - p.x, center.y - p.y) <= r + pad)
        return site.goal;
    }
  }
  return null;
}
