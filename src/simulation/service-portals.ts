import type { Network, ServiceId, TravelDirection } from '../shared/types';
import { portalById } from './portals';
import { serviceLines } from './train-services';

function opposite(direction: TravelDirection): TravelDirection {
  return direction === 'west' ? 'east' : 'west';
}

export function serviceEntry(
  network: Network,
  service: ServiceId,
  direction: TravelDirection,
) {
  return portalById(network, serviceLines[service].ends[opposite(direction)]);
}

export function serviceExit(
  network: Network,
  service: ServiceId,
  direction: TravelDirection,
) {
  return portalById(network, serviceLines[service].ends[direction]);
}

export function inboundDirection(
  service: ServiceId,
  portalId: string,
): TravelDirection {
  return serviceLines[service].ends.east === portalId ? 'west' : 'east';
}
