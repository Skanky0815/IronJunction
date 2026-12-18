import type { GameState } from './types';
import type { WesthafenRun } from './westhafen-run';

export const stations = [
  ['falkenried', 'Falkenried'],
  ['westhafen', 'Westhafen'],
  ['kleinwalde', 'Kleinwalde'],
] as const;
export type StationKey = (typeof stations)[number][0];
export type LinkedService = WesthafenRun['service'];
export type Movement = {
  from: 'falkenried' | 'westhafen';
  number: number;
  departed: number;
  released: number;
  sender: string;
  receiver: string;
  cleared?: boolean;
  arrived?: number;
  service: LinkedService;
};
export type District = {
  station: StationKey;
  plan: PlannedLeg[];
  journeys: Movement[];
  branch: { arrival?: number; departure?: number };
};
export type DistrictStates = Record<StationKey, GameState>;
export type PlannedLeg = {
  from: string;
  to: string;
  start?: number;
  end?: number;
} & ({ service: LinkedService; number: number } | { label: string });
