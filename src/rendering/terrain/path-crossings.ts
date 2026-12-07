import type { Network, Point } from '../../shared/types';
import { networkMemo } from '../tracks/track3d/track3d-network-memo';
import { roadCrossingSite } from '../road-crossing-site';
import { accessPaths } from './access-paths';
import { trackHits } from './track-index';

export type PathCrossing = Point & { angle: number; width: number };

export const pathCrossings = networkMemo((n: Network): PathCrossing[] => [
  ...roadCrossings(n),
  ...accessPaths(n).flatMap((path) =>
    path.points.slice(1).flatMap((b, i) =>
      trackHits(n, path.points[i], b).map((q) => ({
        x: q.x,
        y: q.y,
        angle: q.angle,
        width: path.width,
      })),
    ),
  ),
]);

function roadCrossings(n: Network): PathCrossing[] {
  const site = roadCrossingSite(n);
  return site ? [{ ...site, angle: site.angle }] : [];
}
