import type { LoadingSite } from '../shared/types';

type Bounds =
  | { kind: 'start' | 'end'; from: number; to: number }
  | { kind: 'split'; span: number; minimum: number; end: number }
  | { kind: 'warehouse'; lead: string; span: number; end: number }
  | { kind: 'axis'; from: number; to: number; margin: number }
  | { kind: 'chute'; offset: number; reach: number }
  | { kind: 'crane'; crane: string };

export type LoadingRamp = {
  offset: number;
  floor: number;
  base: 'rail' | 'ground';
  requiresShed?: boolean;
};
export const shedRamp: LoadingRamp = {
  offset: 1.7,
  floor: 1.1,
  base: 'ground',
  requiresShed: true,
};
export const villageRamp: LoadingRamp = {
  offset: 1.8,
  floor: 1.1,
  base: 'rail',
};
export type LoadingSection = {
  approach?: 'Zum' | 'Zur';
  plate: string | null;
  marker?: 'stones' | 'ends' | 'none';
  markerOffset?: number;
  boardCrane?: { offset: number; reach: number; plate: string };
  ramp?: LoadingRamp;
  loadingCrew?: boolean;
  role?: 'fireman' | 'brakeman';
  main?: LoadingSite;
  name?: string;
  side?: 1 | -1;
  hint: string;
  message?: string;
  bounds: Bounds;
};
export type LoadingPlan = Record<LoadingSite, LoadingSection>;
export const QUARRY_CHUTE_REACH = 7;
export const bunker =
  'Kohlewagen vollständig in der Entladezone neben dem Bansen abstellen.';
