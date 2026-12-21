import { NEIGHBOURS } from '../levels/network/rail-network';
import { portalSide, requireNeighbourPortal } from './neighbour-connection';
import { handover } from './level-freight';
import { networkLevel } from '../levels/catalog';
import type {
  GameState,
  Network,
  FreightTraffic,
  TravelDirection,
} from '../shared/types';

export type FreightOrigin = NonNullable<FreightTraffic['collectionOrigin']>;
export function freightInboundDirection(
  network: Network,
  origin = networkLevel(network)?.freight.handover,
): TravelDirection {
  if (!origin)
    throw Error('Keine Einfahrtrichtung für die Übergabe hinterlegt.');
  const portal = requireNeighbourPortal(network, origin, 'inbound');
  return portalSide(network, portal) === 'east' ? 'west' : 'east';
}
export function freightOutboundDirection(
  network: Network,
  origin?: FreightOrigin,
): TravelDirection {
  return freightInboundDirection(network, origin) === 'west' ? 'east' : 'west';
}
export function freightOrigin(s: GameState): FreightOrigin {
  return s.freight?.collectionOrigin ?? handover(s);
}
export function freightOriginName(s: GameState, origin?: FreightOrigin) {
  return NEIGHBOURS[origin ?? handover(s)].name;
}
