import type { Commodity } from './types';

export type DistrictWagon = {
  id: string;
  model: string;
  mark: string;
  brakeCab: boolean;
  commodity: Commodity;
  amount: number;
  length: number;
  destination?: string;
  forecast?: string;
  ready?: number;
  transport?: string;
  vehicleId?: string;
  label?: string;
  due?: number;
  transfer?: { path: string[]; release: number };
  delivered?: number;
};

export type DistrictTrain = {
  number: number;
  engine: string;
  length: number;
  calls: { station: string; name: string; time: number }[];
  wagons: DistrictWagon[];
  arrived?: number;
};

export type DistrictFreight = {
  reserve: Partial<Record<Commodity, number>>;
  trains: DistrictTrain[];
  day: number;
  coal: number;
  next: number;
};

export type TransferVisit = {
  path: string[];
  returning: boolean;
  drop: string[];
  through: string[];
  arrival: number;
};
export type RegionalDispatch = {
  available: number;
  ready: number;
  urgent?: boolean;
  visit?: TransferVisit;
};
export type RegionState = {
  dispatch?: RegionalDispatch;
  fixed: boolean;
  forestIndex?: number;
  district?: DistrictFreight;
};
