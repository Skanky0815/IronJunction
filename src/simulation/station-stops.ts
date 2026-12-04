import { PLATFORM_TRACK } from './world-platform-loop';
import type { Network, Portal } from '../shared/types';
import { homeSignalOf } from './line-blocks';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import { stopBoard } from './stop-markers';

export type Stop = { edgeId: string; distance: number };

function beforeSignal(network: Network, signalId: string): Stop {
  const signal = network.signals.find((sig) => sig.id === signalId);
  if (!signal) throw Error(`Signal ${signalId} fehlt.`);
  const { edgeId, distance, direction } = signal.position;
  return { edgeId, distance: distance - direction * SIGNAL_STOP_DISTANCE };
}

function board(network: Network, edgeId: string, direction: 1 | -1): Stop {
  const marker = stopBoard(network, edgeId, direction, ['stop']);
  if (!marker) throw Error(`Halttafel auf ${edgeId} fehlt.`);
  return { edgeId, distance: marker.position.distance };
}

export function homeStop(network: Network, portal: Portal) {
  return beforeSignal(network, homeSignalOf(network, portal));
}

export function platformStop(
  network: Network,
  direction: 1 | -1,
  edgeId = PLATFORM_TRACK,
) {
  return board(network, edgeId, direction);
}

export function deliveryStop(network: Network) {
  return board(network, 'g4', -1);
}

export function westClearStop(network: Network) {
  return beforeSignal(network, 'SpDw');
}

export function runAroundStop(network: Network) {
  return board(network, 'g1', 1);
}

export function sidingStop(network: Network, siding: string, travel: 1 | -1) {
  const signal = network.signals.find(
    (sig) =>
      sig.kind === 'ground' &&
      sig.position.edgeId === siding &&
      sig.position.direction === travel,
  );
  if (!signal) throw Error(`Gleissperrsignal auf ${siding} fehlt.`);
  return beforeSignal(network, signal.id);
}
