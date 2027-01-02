import type { CharacterId } from '../../shared/characters';
import type { Commodity, IndustryId } from '../../shared/types';
import type { IndustryConfig } from '../../simulation/industry-config';
import type { Shipment } from '../../simulation/level-freight';
import type { Duty } from '../../simulation/level-services';
import type { Yard } from '../network/virtual-yards';
import type { TownSize } from '../../shared/towns';

export type Location = {
  name: string;
  size: TownSize;
  at: readonly [number, number];
};
export type RegionalPlace = Location & {
  dispatcher?: CharacterId;
  yard?: Yard;
  tracks: number;
  dwell: number;
  economy:
    | { kind: 'town'; profile: IndustryConfig }
    | {
        kind: 'sites';
        sites: IndustryConfig[];
        remoteIds?: Record<string, string>;
        exchange: Partial<Record<Commodity, IndustryId>>;
      };
};
export type RegionalLine = {
  a: string;
  b: string;
  meters: number;
  sections: number;
  main?: boolean;
  double?: boolean;
};
export type Border = Location & {
  id: string;
  via: string;
  meters: number;
  sections: number;
};
export type PassengerLine = {
  route: readonly [readonly string[], readonly number[]];
  category: 'P' | 'S' | 'D';
  stops?: readonly string[];
};
export type Roster = {
  line: string;
  engine: string;
  cars: string[];
  pairs: [number, string, string][];
  fromEast?: boolean;
};
export type PassengerService = {
  lines: Record<string, PassengerLine>;
  duties: Roster[];
  dwell: number;
  exceptions?: Record<number, Record<string, number>>;
};
export type Lot = [
  commodity: Commodity,
  key: string,
  count: number,
  limit?: number,
  cabKey?: string,
];
export type ImportService = {
  returnNumber: number;
  number: number;
  engine: string;
  offset: number;
  path: string[];
  lots: Lot[];
  threshold?: [Commodity, number];
  label?: string;
};
export type Distribution = {
  hub: string;
  paths: Record<string, string[]>;
  alternatives?: string[][];
  stores: string[];
  replenishable: string[];
  transferEngine: string;
  transferFleet?: string[];
  transferSpeed: number;
  importSpeed: number;
  maxLength: number;
  maxWagons: number;
  wait: number;
  collectionWindow: number;
  headway: number;
  minimum: Partial<Record<Commodity, number>>;
  imports: ImportService[];
};
export type DepotRole = 'passenger' | 'goods' | 'yard';
type Shift = { task: string; model: string } & (
  | { role: 'yard'; hours: number; importsOnly?: boolean }
  | { role: 'goods'; to: string; shuntingMeters: number }
);
type Spare = {
  task: string;
  model: string;
  per: number;
  groups: [DepotRole, string[]][];
};
export type DepotConfig = {
  home: string;
  shifts?: Shift[];
  reserves?: Spare[];
};
export type OpeningStock = Record<
  string,
  [
    key: string,
    first: number,
    count: number,
    track: string,
    edge?: string,
    head?: number,
  ][]
>;

export type RegionDefinition = {
  openingStock?: OpeningStock;
  id: string;
  name: string;
  at: readonly [number, number];
  places: Record<string, RegionalPlace>;
  borders: readonly Border[];
  lines: readonly RegionalLine[];
  passengers: PassengerService;
  distribution: Distribution;
  depots: DepotConfig[];
};
export type ReceivingYard = {
  stalls?: number[];
  guardVans?: { edgeId: string; distance: number; numbers: string[] };
  tracks: string[];
  preferred: string[];
  halt: number;
  home: { edgeId: string; distance: number };
};
type DepotPoint = { edgeId: string; distance: number };
export type PassengerSiding = {
  locomotive: { stall: number } | DepotPoint;
  edgeId: string;
  fromEnd: number;
};
export type PlatformPlan = {
  mixed?: { consist: string; number: number };
  sidings?: Record<string, PassengerSiding>;
  through: Record<string, string>;
  terminal?: string;
  byConsist?: Record<string, string>;
  loops?: Record<string, Extract<Duty, { kind: 'turn' }>['loop']>;
  origin?: NonNullable<import('../catalog').CounterPlan['platform']>;
};
export type StationOperation = {
  service: { kind: 'scheduled'; platforms: PlatformPlan } | { kind: 'none' };
  partners?: string[];
  freightLink?: {
    via: IndustryId;
    sources: Partial<Record<Commodity, IndustryId>>;
    receivers: Partial<Record<Commodity, IndustryId>>;
  };
  transferStop?: boolean;
  initialFreight?: Shipment[];
  receiving?: ReceivingYard;
};
