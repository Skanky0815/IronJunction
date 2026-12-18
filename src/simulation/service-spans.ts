import type { Network } from '../shared/types';
import type { PullOutSpan } from './pull-out-zones';

export function shedTracks(network: Network) {
  return network.edges.table
    ? ['stall1', 'stall2', 'stall3', 'stall4', 'stall5']
    : SHED_STAND_TRACKS;
}
export const SHED_STAND_TRACKS = ['shed', 'shedTwo'];
export const SHED_STAND_LENGTH = 28;
export const SMOKEBOX_TRACK = 'smokebox';

export function smokeboxSpan(network: Network): PullOutSpan | null {
  const edge = network.edges[SMOKEBOX_TRACK];
  if (!edge) return null;
  const high = edge.geometry.length;
  const low = high - SHED_STAND_LENGTH;
  if (low < 0) return null;
  return { edgeId: edge.id, low, high };
}

export function serviceSpans(network: Network): PullOutSpan[] {
  const spans = shedTracks(network)
    .filter((id) => network.edges[id])
    .map((id) => {
      const high = network.edges[id].geometry.length;
      return { edgeId: id, low: Math.max(0, high - SHED_STAND_LENGTH), high };
    });
  const outdoor = smokeboxSpan(network);
  if (outdoor) spans.push(outdoor);
  return spans;
}
