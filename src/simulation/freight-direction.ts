import type {
  FreightTraffic,
  GameState,
  TravelDirection,
} from '../shared/types';

export type FreightOrigin = NonNullable<FreightTraffic['collectionOrigin']>;

export function freightInboundDirection(
  origin: FreightOrigin = 'lindenau',
): TravelDirection {
  return origin === 'westhafen' ? 'east' : 'west';
}

export function freightOutboundDirection(
  origin?: FreightOrigin,
): TravelDirection {
  return freightInboundDirection(origin) === 'west' ? 'east' : 'west';
}

export function freightOrigin(s: GameState): FreightOrigin {
  return s.freight?.collectionOrigin ?? 'lindenau';
}

export function freightOriginName(origin?: FreightOrigin) {
  return origin === 'westhafen' ? 'Westhafen' : 'Lindenau';
}
