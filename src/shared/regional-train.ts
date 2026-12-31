export type RegionalCall = {
  station: string;
  track?: string;
  arrival?: number;
  departure?: number;
  arrived?: number;
  departed?: number;
};

export type ForestRun = {
  consist: string;
  vehicles: string[];
  calls: RegionalCall[];
  phase: string;
  number: number;
  returnNumber: number;
  through?: RegionalTrain;
  feeder: {
    number: number;
    arrival: number;
    arrived?: number;
    transfer: number;
    deadline: number;
  };
};

export type RegionalTrain = {
  id: string;
  number: number;
  vehicles: string[];
  calls: RegionalCall[];
  models?: string[];
  section: number;
  waiting?: string;
  reservedAt?: number;
  handedOverAt?: number;
  releasedAt?: number;
};

export type RegionalLink = {
  train: RegionalTrain;
  consistId: string;
  lines: string[];
  direction: 'inbound' | 'outbound';
  track: string;
};
