import { HOUR, INDUSTRIES } from '../simulation/industries';
import type { GameState } from '../shared/types';
import { assignTransportWagon } from '../simulation/wagon-assignment';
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
  const gravel = s.economy.transports.find(
    (t) => t.from === 'mine' && t.commodity === 'Schotter',
  )!;
  for (const id of ['wagen-01', 'wagen-02', 'wagen-03'])
    assignTransportWagon(s, gravel.id, id, 15);
}
