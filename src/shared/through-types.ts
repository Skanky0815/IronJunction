import type { ThroughServiceId } from './types';

export type ThroughPhase =
  | 'scheduled'
  | 'approaching'
  | 'atSignal'
  | 'passing'
  | 'entering'
  | 'overtaking'
  | 'leaving'
  | 'arriving'
  | 'boarding'
  | 'departing';
export type ThroughTraffic = {
  enabled: boolean;
  interval: number;
  nextDue: number;
  availableAt: number;
  visit: number;
  completedVisits: number;
  overtakes: number;
  direction: 'westbound' | 'eastbound';
  phase: ThroughPhase;
  siding: string | null;
  awaitVisit: number;
  awaitService: ThroughServiceId | null;
  consistId: string;
  locomotiveId: string;
  cooldown: number;
  waitReason: string;
  brakemen: string[];
  departAt: number;
};
