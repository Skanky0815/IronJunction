import type { GameState, Network } from '../shared/types';
import { sample } from './geometry';
import { vehiclePoses } from './track';

export const QUARRY_OPEN_TIME = 1.4;
export const QUARRY_CLOSE_TIME = 1.2;
export function quarrySite(network: Network) {
  const distance = network.edges.mine.geometry.length - 100;
  return {
    edgeId: 'mine',
    distance,
    ...sample(network.edges.mine.geometry, distance),
  };
}
export function underQuarry(s: GameState, vehicleId: string) {
  const p = vehiclePoses(s).find((p) => p.id === vehicleId);
  return (
    !!p &&
    !p.offstage &&
    p.edgeId === 'mine' &&
    Math.abs(p.distance - quarrySite(s.network).distance) < 0.1
  );
}
