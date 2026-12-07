import type { Network } from '../shared/types';

export const WORKSHOP_EDGE = 'shed';
export const WORKSHOP_LENGTH = 60;
const BUFFER_CLEARANCE = 12;

export function workshopSpan(network: Network) {
  const edge = network.edges[WORKSHOP_EDGE];
  if (!edge) return null;
  const high = edge.geometry.length;
  return { edgeId: edge.id, low: high - WORKSHOP_LENGTH, high };
}

export function workshopGoal(network: Network) {
  const span = workshopSpan(network);
  return (
    span && { edgeId: span.edgeId, distance: span.high - BUFFER_CLEARANCE }
  );
}

export function inWorkshopSpan(network: Network, edgeId: string, at: number) {
  const span = workshopSpan(network);
  return !!span && span.edgeId === edgeId && at >= span.low && at <= span.high;
}
