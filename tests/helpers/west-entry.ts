import type { GameState } from '../../src/shared/types';
import { SIGNAL_STOP_DISTANCE } from '../../src/simulation/stop-distance';

export const A_POSITION = 100;

export function westEntry(s: GameState) {
  const length = s.network.edges.lead.geometry.length;
  const at = (leadDistance: number) => length - leadDistance;
  return {
    at,
    signal: at(A_POSITION),
    stop: at(A_POSITION + SIGNAL_STOP_DISTANCE),
  };
}

export function t3BeforeA(s: GameState, gap = 60) {
  const c = s.consists[0];
  const { at } = westEntry(s);
  c.path = [
    { edgeId: 'lead', direction: -1 },
    { edgeId: 'west', direction: 1 },
  ];
  c.head = at(A_POSITION + gap);
  c.target = null;
  return c;
}
