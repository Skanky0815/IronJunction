import { HOUR, INDUSTRIES } from '../simulation/industries';
import type { GameState } from '../shared/types';
import { assignWagons } from '../simulation/economy-assign';
import { updateTransports } from '../simulation/economy-transport';
import { createWorld } from '../simulation/world';

export const LOADING_START =
  Math.max(...INDUSTRIES.map((site) => site.loading[0][0])) * HOUR;

export function loadingWorld() {
  const s = createWorld();
  s.time = LOADING_START;
  assignFixtureWagons(s);
  return s;
}

export function assignFixtureWagons(s: GameState) {
  assignWagons(s);
  updateTransports(s);
}
