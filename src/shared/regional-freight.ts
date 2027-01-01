import type { IndustryConfig } from '../simulation/industry-config';
import type { BranchId } from '../levels/network/branch-yards';
export type Relay = {
  from: BranchId;
  wagons: string[];
  arrival: number;
  track: string;
};
export type FreightAction = 'send' | 'return';
export type RegionalFreight = {
  district?: import('./district-freight').DistrictFreight;
  branches?: IndustryConfig[];
  port?: { sites: IndustryConfig[]; economy: import('./types').Economy };
  relay?: Relay;
  relayLog?: Pick<Relay, 'from' | 'arrival'>[];
  wagon: string;
  number: string;
  amount: number;
  delivered: number;
  load: number;
  phase:
    | 'ready'
    | 'offered'
    | 'departing'
    | 'transit'
    | 'entering'
    | 'shunting'
    | 'unloading'
    | 'empty'
    | 'home';
  homeward: boolean;
  requested?: FreightAction;
  wait?: string;
  reserved: boolean;
  train?: number;
  transportId: string;
  demand: number;
  stock: number;
  times: Partial<
    Record<'out' | 'arrival' | 'unloaded' | 'back' | 'home', number>
  >;
};
