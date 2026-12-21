import type { Consist, Network } from '../shared/types';
import { buildTurnouts } from './trackwork';
export * from './network-kit';
export function withTurnouts(network: Network) {
  network.turnouts = buildTurnouts(network);
  return network;
}

export function parked(
  id: string,
  vehicleIds: string[],
  edgeId: string,
  head: number,
  status: string,
): Consist {
  return {
    movementMode: 'shunt',
    id,
    vehicleIds,
    path: [{ edgeId, direction: 1 }],
    head,
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    status,
  };
}
