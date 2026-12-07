import type { Consist, GameState } from '../shared/types';
import { BEYOND_SHUNT_LIMIT, hasShuntPermit } from './shunt-permits';
import { trafficQuiet } from './traffic';

type LimitedStop = { beyondLimit: boolean; limitMarkerId?: string };

export function passShuntLimit(
  s: GameState,
  c: Consist,
  stop: LimitedStop,
): string | null {
  if (!stop.beyondLimit) return null;
  const markerId = stop.limitMarkerId;
  if (!markerId) return BEYOND_SHUNT_LIMIT;
  if (hasShuntPermit(s, c.id, markerId)) return null;
  return trafficQuiet(s, {
    type: 'shuntPermit',
    consistId: c.id,
    markerId,
    granted: true,
  });
}
