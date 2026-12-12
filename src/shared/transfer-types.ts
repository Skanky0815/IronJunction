import type { FreightWagonSpec } from './freight-types';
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
export type TransferTrip = {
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
export type Transfers = {
  serial: number;
  trips: TransferTrip[];
  pickups: TransferPickup[];
};
