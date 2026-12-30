import type { GameState, IndustryId } from '../../src/shared/types';
import { industry } from '../../src/simulation/industries';

const LEAD = 600;

export function industryOpen(s: GameState, id: IndustryId) {
  const hours = industry(id, s).loading ?? [[0, 24]];
  const now = s.time % 86400;
  return hours.some(
    ([from, to]) => now >= from * 3600 - LEAD && now <= to * 3600 - 2 * LEAD,
  );
}
