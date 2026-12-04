import type { Network } from '../../shared/types';
import { mapTurnoutSleepers } from './map-turnout-sleepers';
export type { MapSleeper as TurnoutSleeper } from './map-turnout-sleepers';

export function turnoutSleeperPlan(n: Network) {
  return mapTurnoutSleepers(n, n.switches[0]);
}
