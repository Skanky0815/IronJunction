import { memoByNetwork } from '../tracks/track3d/track3d-network-memo';
import type { Network, Point } from '../../shared/types';
import { roadCrossings } from '../road-crossing-site';
import { accessPaths } from './access-paths';
import { trackHits } from './track-index';

export type PathCrossing = Point & { angle: number; width: number };

export const pathCrossings = memoByNetwork((n: Network): PathCrossing[] => [
  ...roadCrossings(n)
    .filter((c) => !c.paving)
    .map((c) => c.site),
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
