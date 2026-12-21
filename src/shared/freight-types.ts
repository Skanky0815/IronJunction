import type { IndustryId } from './economy-types';
import type { NeighbourId } from '../levels/network/rail-network';
export type FreightNeighbour = Extract<NeighbourId, IndustryId>;
export type FreightPhase =
  | 'scheduled'
  | 'requested'
  | 'approaching'
  | 'atSignal'
  | 'arriving'
  | 'clearingWest'
  | 'returnEast'
  | 'pwArriving'
  | 'pwClearingWest'
  | 'pwBypass'
  | 'pwClearingEast'
  | 'pwCoupling'
  | 'pwLeaving'
  | 'pwReturnForPickup'
  | 'waiting'
  | 'collecting'
  | 'departing'
  | 'complete';
export type FreightWagonSpec = {
  classKey: string;
  brakeCab: boolean;
};
export type FreightTraffic = {
  stationId: string;
  collectionOrigin?: FreightNeighbour;
  deliveryOnly?: boolean;
  stockIds?: string[];
  yardTrack?: string;
  pwArrivalStop?: { edgeId: string; distance: number };
  stop?: { edgeId: string; distance: number };
  pwTurnTracks?: { holding: string; bypass: string };
  pwTurnPurpose?: 'waiting' | 'collecting';
  enabled: boolean;
  interval: number;
  nextDue: number;
  availableAt: number;
  visit: number;
  history: {
    visit: number;
    wagons: FreightWagonSpec[];
    incomingIds: string[];
    outboundIds: string[];
    stockIds?: string[];
    departedAt: number;
  }[];
  wagons: FreightWagonSpec[];
  phase: FreightPhase;
  consistId: string;
  locomotiveId: string;
  incomingIds: string[];
  brakemen: string[];
  cooldown: number;
  waitReason: string;
  outboundConsistId?: string;
  outboundIds?: string[];
  outboundEdge?: string;
};
