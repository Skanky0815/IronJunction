import type { Network } from '../shared/types';
import { LANDSCAPE_ROADS, ROAD_WIDTH } from './landscape-layout';
import { trackHits } from './terrain/track-index';
import { networkMemo } from './tracks/track3d/track3d-network-memo';

export const roadCrossingSite = networkMemo((network: Network) => {
  const road = LANDSCAPE_ROADS[1];
  const hit = trackHits(
    network,
    { x: road[0], y: road[1] },
    { x: road[2], y: road[3] },
  )[0];
  return hit
    ? {
        x: hit.x,
        y: hit.y,
        edgeId: hit.edge.id,
        distance: hit.distance,
        angle: hit.angle,
        width: ROAD_WIDTH,
      }
    : null;
});
export type RoadCrossingSite = NonNullable<ReturnType<typeof roadCrossingSite>>;
