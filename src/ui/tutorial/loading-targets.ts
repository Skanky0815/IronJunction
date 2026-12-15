import type { GameState } from '../../shared/types';

export const rampTarget = { edgeId: 'kwRamp', distance: 30 };

export function coalTarget(s: GameState) {
  const offset = s.vehicles['t11-01'].length + s.vehicles['wagen-03'].length;
  return {
    edgeId: 'loading',
    distance: s.network.edges.loading.geometry.length + 11 - offset,
  };
}
