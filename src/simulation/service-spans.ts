import type { Network } from '../shared/types';
import type { PullOutSpan } from './pull-out-zones';

export const SHED_STAND_TRACKS = ['shed', 'shedTwo'];
export const SHED_STAND_LENGTH = 28;

export function serviceSpans(network: Network): PullOutSpan[] {
  return SHED_STAND_TRACKS.filter((id) => network.edges[id]).map((id) => {
    const high = network.edges[id].geometry.length;
    return { edgeId: id, low: Math.max(0, high - SHED_STAND_LENGTH), high };
  });
}
