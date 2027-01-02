import type { IndustryId, Point } from '../shared/types';
export type WorkshopStand = {
  track: string;
  stall: number;
  markedLength: number;
  serviceLength: number;
  stopFromEnd: number;
};
export type TablePlan = {
  edge: string;
  entryNode: string;
  rotorA: string;
  rotorB: string;
  radius: number;
  speed: number;
  standLength: number;
  bays: (WorkshopStand & {
    node: string;
    angle: number;
    outdoor?: boolean;
    name?: string;
    length?: number;
    entryNode?: string;
    entryLabel?: string;
  })[];
};
export const RADIUS = 12;
export const ANGLE = Math.PI / 12;
export const STALLS = [1, 2, 3, 4, 5];
export const ENTRY_STALL = 3;
export const harbourTable: TablePlan = {
  edge: 'table',
  entryNode: 'bwe',
  rotorA: 'rotorA',
  rotorB: 'rotorB',
  radius: RADIUS,
  speed: ANGLE / 5,
  standLength: 39,
  bays: STALLS.map((stall) => ({
    stall,
    track: 'stall' + stall,
    markedLength: 28,
    serviceLength: 39,
    stopFromEnd: 12,
    node: 'bay' + stall,
    angle: (stall - ENTRY_STALL) * ANGLE,
  })),
};
export const SHED_STAND_LENGTH = 28;
export const SHED_STAND_TRACKS = ['shed', 'shedTwo'];
export const SAND_STOCK = 1500;
export const treatment = {
  stock: SAND_STOCK,
};
export type CranePlan = {
  id: string;
  track: string;
  offset: number;
  fromEnd?: boolean;
  label?: string;
  apron?: boolean;
} & (
  | { kind: 'coal'; store: IndustryId; focus?: boolean; bunkerOffset?: Point }
  | { kind: 'water'; secondTrack?: string }
  | { kind: 'sand'; industry: IndustryId }
);
export type CleaningPlan = { track: string; label: string; offset: number } & (
  { kind: 'deslag' } | { kind: 'smokebox'; length: number; stop: string }
);
export type Depot = {
  service: typeof treatment;

  waterContinuations?: {
    edgeId: string;
    distance: number;
    tolerance: number;
  }[];
} & (
  | { table: TablePlan; stands?: never }
  | { stands: WorkshopStand[]; table?: never }
);
export const straightShed: Depot = {
  stands: SHED_STAND_TRACKS.map((track, index) => ({
    track,
    stall: index + 1,
    markedLength: SHED_STAND_LENGTH,
    serviceLength: 60,
    stopFromEnd: 12,
  })),
  service: treatment,
  waterContinuations: [{ edgeId: 'g1', distance: 300, tolerance: 6 }],
};
