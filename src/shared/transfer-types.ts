import type { TrainRun, TravelDirection } from './types';

export type TransferPhase = 'ordered' | 'departed' | 'arrived';
export type TransferTrip = {
  id: string;
  consistId: string;
  locomotiveId: string;
  neighbourId: string;
  portalId: string;
  direction: TravelDirection;
  train: TrainRun;
  phase: TransferPhase;
  orderedAt: number;
  departedAt: number | null;
  arrivedAt: number | null;
};
export type Transfers = { serial: number; trips: TransferTrip[] };
