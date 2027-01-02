import type { ServiceKind } from './types';
import type { LoadingSite } from './economy-types';

export type CargoStep = {
  kind: 'load' | 'unload';
  site: LoadingSite;
  orderIds: string[];
  label: string;
};
export type ServiceStep = {
  kind: ServiceKind;
  craneId: string;
  label: string;
};
export type PullOutStep = { kind: 'pullOut'; signalId: string; label: string };
export type PullOut = {
  signalId: string;
  markerId: string;
  edgeId: string;
  distance: number;
  requested: boolean;
};
export type ShuntStep =
  | CargoStep
  | ServiceStep
  | PullOutStep
  | { kind: 'drive'; edgeId: string; distance: number; label: string }
  | { kind: 'couple'; wagonIds: string[]; label: string }
  | { kind: 'detach'; wagonIds: string[]; label: string };
export type ShuntingStatus =
  'ready' | 'running' | 'paused' | 'done' | 'cancelled';
export type ShuntingOrder = {
  beforeCab?: string[];
  locomotiveId: string;
  steps: ShuntStep[];
  current: number;
  started: boolean;
  reported: boolean;
  wait?: { signalId: string; edgeId: string };
  dispatch?: { goal: 'deliver' | 'form'; orderIds: string[]; retryAt: number };
  status: ShuntingStatus;
  reason: string;
};
export type ShuntPermit = {
  consistId: string;
  markerId: string;
  passed: boolean;
};
export type Uncoupling = {
  kind?: 'couple';
  at?: 'front' | 'rear';
  startAlong?: number;
  nextGoal?: { edgeId: string; distance: number };
  after: number;
  elapsed: number;
  walk: number;
  back: number;
  fromId: string;
  wagonId: string;
  end: 1 | -1;
  side: 1 | -1;
  vehicleIds: string[];
  split: boolean;
};
export type RadioLeg = {
  edgeId: string;
  distance: number;
  label: string;
  facing: number;
  wagon?: string;
};
export type CabRequest = {
  legs: RadioLeg[];
  length: number;
  phase: 'waiting' | 'granted' | 'clear';
  message: string;
  retry: number;
};
export type Cab = {
  request?: CabRequest;
  mapTarget?: true;
  locomotiveId: string;
  direction: number;
  throttle: number;
  drainsOpen: boolean;
  condensate?: number;
  boilerBar: number;
  pipeBar: number;
  trainBar: number;
  directBar: number;
  brake: number;
  locoBrake: number;
  rolling?: boolean;
  speeding?: true;
  hasty?: true;
};
