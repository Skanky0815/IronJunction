import type { LoadingSite } from './economy-types';

export type CargoStep = {
  kind: 'load' | 'unload';
  site: LoadingSite;
  orderIds: string[];
  label: string;
};
export type ShuntStep =
  | CargoStep
  | { kind: 'drive'; edgeId: string; distance: number; label: string }
  | { kind: 'couple'; wagonIds: string[]; label: string }
  | { kind: 'detach'; wagonIds: string[]; label: string };
export type ShuntingStatus =
  'ready' | 'running' | 'paused' | 'done' | 'cancelled';
export type ShuntingOrder = {
  locomotiveId: string;
  steps: ShuntStep[];
  current: number;
  started: boolean;
  reported: boolean;
  status: ShuntingStatus;
  reason: string;
};
export type ShuntPermit = {
  consistId: string;
  markerId: string;
  passed: boolean;
};
