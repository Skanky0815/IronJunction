import { stopBoard } from './stop-markers';
import type { Network } from '../shared/types';
import {
  SMOKEBOX_TRACK,
  SHED_STAND_LENGTH,
  serviceSpans,
} from './service-spans';

export const WORKSHOP_EDGE = SMOKEBOX_TRACK;
export const WORKSHOP_LENGTH = SHED_STAND_LENGTH;
const BUFFER_CLEARANCE = 12;

export function workshopKind(edgeId = WORKSHOP_EDGE) {
  return edgeId === SMOKEBOX_TRACK ? 'smokebox' : 'repair';
}

export function workshopSpan(network: Network, edgeId = WORKSHOP_EDGE) {
  return serviceSpans(network).find((span) => span.edgeId === edgeId) ?? null;
}

export function workshopGoal(network: Network, edgeId = WORKSHOP_EDGE) {
  const span = workshopSpan(network, edgeId);
  if (!span) return null;
  if (edgeId === SMOKEBOX_TRACK) {
    const stop = stopBoard(network, edgeId, 1, ['stop']);
    return stop ? { edgeId, distance: stop.position.distance } : null;
  }
  return { edgeId, distance: span.high - BUFFER_CLEARANCE };
}

export function inWorkshopSpan(network: Network, edgeId: string, at: number) {
  return serviceSpans(network).some(
    (span) => span.edgeId === edgeId && at >= span.low && at <= span.high,
  );
}
