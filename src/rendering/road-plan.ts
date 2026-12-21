import type { Network } from '../shared/types';
import { networkLevel } from '../levels/catalog';
import type { RoadPlan } from '../levels/roads';

import { memoByNetwork } from './tracks/track3d/track3d-network-memo';
export const roadPlan = memoByNetwork((n: Network): RoadPlan => {
  const level = networkLevel(n);
  const plan = level ? level.map.scenery.roads?.(n) : n.isolatedRoads;
  return plan ?? { routes: [] };
});
