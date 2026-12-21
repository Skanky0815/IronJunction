import { platformTracks } from './train-goals';
import { stationOf } from './station-arrival';
import { networkLevel } from '../levels/catalog';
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
  edgeId = networkLevel(network)?.defaultPlatforms?.[
    direction === 1 ? 'east' : 'west'
  ] ?? platformTracks(network, direction)[0],
) {
  if (!edgeId) throw Error('Kein Bahnsteighalt in dieser Richtung.');
  return board(network, edgeId, direction);
}

export function deliveryStop(
  network: Network,
  edgeId = stationOf(network).freightTrackIds[0],
) {
  return board(network, edgeId, -1);
}

export const CLEAR_GAP = 5;

export type ClearStop = Stop & {
  direction: 1 | -1;
  beyondLimit: boolean;
  limitMarkerId?: string;
};

function continueOver(network: Network, edgeId: string, overshoot: number) {
  const edge = network.edges[edgeId],
    node = overshoot < 0 ? edge.from : edge.to,
    over = overshoot < 0 ? -overshoot : overshoot - edge.geometry.length;
  if (network.switches.some((sw) => sw.nodeId === node)) return null;
  const next = Object.values(network.edges).find(
    (e) => e.id !== edgeId && (e.from === node || e.to === node),
  );
  if (!next) return null;
  const outward = next.from === node;
  return {
    edgeId: next.id,
    distance: outward ? over : next.geometry.length - over,
    direction: (outward ? 1 : -1) as 1 | -1,
  };
}

function beyondShuntLimit(
  network: Network,
  stop: Omit<ClearStop, 'beyondLimit'>,
) {
  return network.stopMarkers.find(
    (m) =>
      m.kind === 'shuntLimit' &&
      m.position.edgeId === stop.edgeId &&
      m.position.direction === stop.direction &&
      (stop.distance - m.position.distance) * stop.direction > 1e-6,
  );
}

export function clearBeyondSignal(
  network: Network,
  signalId: string,
  length: number,
): ClearStop {
  const signal = network.signals.find((sig) => sig.id === signalId);
  if (!signal) throw Error(`Signal ${signalId} fehlt.`);
  const { edgeId, distance, direction } = signal.position;
  const raw = distance - direction * (length + CLEAR_GAP);
  const inside = raw >= 0 && raw <= network.edges[edgeId].geometry.length;
  const stop = inside
    ? { edgeId, distance: raw, direction: -direction as 1 | -1 }
    : continueOver(network, edgeId, raw);
  if (!stop)
    return {
      edgeId,
      distance: raw,
      direction: -direction as 1 | -1,
      beyondLimit: true,
    };
  const limit = beyondShuntLimit(network, stop);
  return { ...stop, beyondLimit: !!limit, limitMarkerId: limit?.id };
}

export function runAroundStop(network: Network, track?: string) {
  const level = networkLevel(network);
  const via = track ?? level?.duties.find((d) => d.kind === 'turn')?.loop.via;
  if (via)
    return { edgeId: via, distance: network.edges[via].geometry.length / 2 };
  const stop = level?.runAround;
  if (!stop) throw Error('Kein Umfahrhalt eingerichtet.');
  return board(network, stop.edgeId, stop.direction);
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
