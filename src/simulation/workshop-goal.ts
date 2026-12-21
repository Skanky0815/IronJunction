import { repairStands } from './level-depot';
import type { Network } from '../shared/types';
import {
  SMOKEBOX_TRACK,
  SHED_STAND_LENGTH,
  serviceSpans,
  smokeboxSpan,
} from './service-spans';

export const WORKSHOP_EDGE = SMOKEBOX_TRACK;
export const WORKSHOP_LENGTH = SHED_STAND_LENGTH;

export function workshopKind(edgeId: string | undefined, network: Network) {
  return smokeboxSpan(network, edgeId) ? 'smokebox' : 'repair';
}
export function workshopSpan(network: Network, edgeId?: string) {
  if (edgeId === undefined) return smokeboxSpan(network);
  return serviceSpans(network).find((span) => span.edgeId === edgeId) ?? null;
}
export function workshopGoal(network: Network, edgeId?: string) {
  const outdoor = smokeboxSpan(network, edgeId);
  if (outdoor) return { edgeId: outdoor.edgeId, distance: outdoor.distance };
  const stand = repairStands(network).find((s) => s.edgeId === edgeId);
  return stand ? { edgeId: stand.edgeId, distance: stand.distance } : null;
}

export function inWorkshopSpan(network: Network, edgeId: string, at: number) {
  return serviceSpans(network).some(
    (span) => span.edgeId === edgeId && at >= span.low && at <= span.high,
  );
}
