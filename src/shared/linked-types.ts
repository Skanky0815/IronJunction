import type { Commodity } from './economy-types';
import type { TrainRun, Vehicle } from './types';

export type LinkedGame = {
  partner: string;
  numberOffset: number;
  traded: Partial<Record<Commodity, number>>;
};

export type TripLink = {
  accepted: boolean;
  ready: boolean;
  departing: boolean;
  wait: string;
  arrivals: string[];
};

export type LinkedCargo = {
  vehicleId: string;
  commodity: Commodity;
  amount: number;
};

export type LinkedTrain = {
  train: TrainRun;
  vehicles: Vehicle[];
  cargo: LinkedCargo[];
  seconds: number;
};

export type TransferPhase =
  'offered' | 'accepted' | 'refused' | 'withdrawn' | 'departed' | 'entered';

export type LineTransfer = {
  id: string;
  from: string;
  to: string;
  phase: TransferPhase;
  revision: number;
  order: number;
  train: LinkedTrain;
  arrivesAt: number | null;
};

export type LineRequest =
  | {
      type: 'offer';
      id: string;
      station: string;
      to: string;
      train: LinkedTrain;
    }
  | { type: 'accept' | 'refuse' | 'withdraw'; id: string; station: string }
  | { type: 'depart'; id: string; station: string; train: LinkedTrain }
  | { type: 'enter'; id: string; station: string };
