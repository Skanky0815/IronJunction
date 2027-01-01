import type { Commodity } from './economy-types';
import type { TrainRun, Vehicle, PassengerTraffic } from './types';

export type Passage = {
  type: 'passage';
  speed?: number;
  train: TrainRun;
  vehicles: Vehicle[];
  cargo: LinkedCargo[];
  brakes: string[];
  to: string;
  order?: number;
  returnFor?: string;
  station: string;
  id: string;
  at: number;
};

export type RegionalReport = {
  route?: string;
  from: string;
  to: string;
  fraction: number;
  id: string;
  label: string;
  category: string;
  status: string;
  waiting: boolean;
  vehicles: Vehicle[];
};

export type LinkedGame = {
  reports?: RegionalReport[];
  regionalSites?: import('../simulation/industry-config').IndustryConfig[];
  valley?: import('./regional-train').RegionalLink & {
    partner: string;
    number: number;
  };
  forestRun?: import('./regional-train').ForestRun;
  freightRun?: import('./regional-freight').RegionalFreight;
  regional?: import('./regional-train').RegionalLink;
  pending?: Passage[];
  counterOrigin?: string;
  awaiting?: Record<string, string>;
  transit?: Record<string, Commodity>;
  yardWagons?: string[];
  reliefs?: PassengerTraffic[];
  plans?: Record<string, Vehicle[]>;
  inbox?: Record<string, Passage>;
  receipts?: Record<string, number>;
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
  | Passage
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
