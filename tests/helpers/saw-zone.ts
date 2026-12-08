import type { GameState } from '../../src/shared/types';
import { loadingZone } from '../../src/simulation/loading-zones';

export function sawHead(s: GameState, fromEnd = 15) {
  const zone = loadingZone(s.network, 'saw');
  return Math.min(zone.high - 0.3, zone.low + 120 - fromEnd);
}
