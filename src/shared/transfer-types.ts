import type { Commodity, IndustryId } from './economy-types';
import type { FreightWagonSpec, FreightNeighbour } from './freight-types';
import type { TrainRun, TravelDirection } from './types';

export type TransferPhase =
  'ordered' | 'departed' | 'arrived' | 'returning' | 'entering';
export type TransferFormationApproval = {
  key: string;
  brakemen: string[];
  acceptViolations: boolean;
};
export type TransferFormationReview = TransferFormationApproval & {
  crewCost: number;
  settled: boolean;
};
export type WagonNeed = {
  count: number;
  classKey: string;
  commodity: Commodity | null;
  destination: IndustryId | null;
  loaded: boolean;
};

export type NeighbourWagonRequest = {
  id: string;
  neighbourId: FreightNeighbour;
  need: WagonNeed;
};

export type TransferDraft = {
  locomotiveId: string;
  neighbourId: string;
  departure: number;
  returnDeparture: number | null;
  need?: WagonNeed;
};

export type WagonNote = {
  vehicleId: string;
  orderId: string | null;
  destination: string | null;
  setOut: boolean;
};

export type TransferTrackAssignment = {
  receiving: string;
  setOut: string | null;
};
export type NeighbourWagonPlacement = {
  neighbourId: string;
  track: string;
  vehicleId: string;
  move?: { to: string; readyAt: number };
};

export type TransferTrip = {
  exchangeUntil?: number;
  served?: number;
  calls?: {
    station: string;
    arrival: number;
    departure: number;
    parked?: string;
  }[];
  link?: import('./linked-types').TripLink;
  draft?: TransferDraft;
  note?: WagonNote[];
  tracks?: TransferTrackAssignment;
  nextPickupCheck?: number;
  returnDeparted?: boolean;
  readyAt?: number;
  formation: TransferFormationReview;
  id: string;
  consistId: string;
  locomotiveId: string;
  neighbourId: string;
  portalId: string;
  direction: TravelDirection;
  train: TrainRun;
  phase: TransferPhase;
  offered: boolean;
  orderedAt: number;
  departedAt: number | null;
  arrivedAt: number | null;
  returnAt: number | null;
  waitReason: string;
};
export type TransferPickupWagon = FreightWagonSpec & { slot: number };
export type TransferPickup = {
  id: number;
  tripId: string;
  neighbourId: string;
  wagons: TransferPickupWagon[];
};
export type LineEngineJob = {
  locomotiveId: string;
  neighbourId: string;
  wagonIds: string[];
  phase:
    'leavingShed' | 'coupling' | 'brakeTest' | 'away' | 'home' | 'enteringShed';
  until: number;
  waitReason: string;
};
export type LineEngine = {
  stall?: number;
  locomotiveId: string;
  home: { edgeId: string; distance: number };
};
export type LineEngines = {
  engines: LineEngine[];
  jobs: LineEngineJob[];
};
export type Transfers = {
  lineEngines?: LineEngines;
  serial: number;
  drafts: TransferDraft[];
  wagonRequests: NeighbourWagonRequest[];
  wagonDestinations: Record<string, string>;
  parkedWagons: NeighbourWagonPlacement[];
  trips: TransferTrip[];
  pickups: TransferPickup[];
};
