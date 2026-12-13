import type { Network, StopMarker } from '../shared/types';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';

function limit(network: Network, edgeId: string, direction: 1 | -1) {
  const edge = network.edges[edgeId];
  const node = direction === 1 ? edge.to : edge.from;
  const sw = network.switches.find((x) => x.nodeId === node);
  const turnout = network.turnouts.find((t) => t.switchId === sw?.id);
  const clearance = turnout?.clearance[edgeId] ?? 0;
  let distance = direction === 1 ? edge.geometry.length - clearance : clearance;
  for (const signal of network.signals) {
    const p = signal.position;
    if (
      p.edgeId !== edgeId ||
      p.direction !== direction ||
      signal.kind === 'distant'
    )
      continue;
    const stop =
      p.distance -
      direction * (signal.kind === 'ground' ? 0 : SIGNAL_STOP_DISTANCE);
    if ((stop - distance) * direction < 0) distance = stop;
  }
  return distance;
}

export function stationLimits(network: Network, edgeId: string) {
  return { low: limit(network, edgeId, -1), high: limit(network, edgeId, 1) };
}

export function fitsStationTrack(
  network: Network,
  edgeId: string,
  head: number,
  tail: number,
) {
  const { low, high } = stationLimits(network, edgeId);
  return Math.min(head, tail) >= low && Math.max(head, tail) <= high;
}

export function arrivalMarker(
  network: Network,
  marker: StopMarker,
  length: number,
) {
  const { edgeId, direction, distance } = marker.position;
  const tail = distance - direction * length;
  if (fitsStationTrack(network, edgeId, distance, tail)) return marker;
  if (marker.platform || marker.board) return;
  const { low, high } = stationLimits(network, edgeId);
  const from = low + SIGNAL_STOP_DISTANCE + (direction === 1 ? length : 0);
  const to = high - SIGNAL_STOP_DISTANCE - (direction === -1 ? length : 0);
  if (from > to) return;
  const head = Math.max(from, Math.min(distance, to));
  return { ...marker, position: { ...marker.position, distance: head } };
}
