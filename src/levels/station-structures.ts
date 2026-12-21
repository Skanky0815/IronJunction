import type { StationPerson } from '../rendering/station-people-spec';
import type { Point } from '../shared/types';

export type HallPlan = {
  length: number;
  spacing: number;
  overhang: number;
  lift: number;
  rise: number;
  bayLength: number;
  entranceInset: number;
  labels: readonly [string, string];
  signFrames: readonly number[];
  passengers: readonly {
    kind: StationPerson;
    x: number;
    side: 1 | -1;
    angle: number;
  }[];
};
export type BridgePlan = {
  length: number;
  spacing: number;
  clearance: number;
  deck: number;
  rise: number;
  panels: number;
};
export type Paving = {
  x: number;
  y: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  color: number;
  material: 'paving' | 'platformStone' | 'platformIron' | 'platformGravel';
};
export type Fixture = {
  kind: 'lamp' | 'bench';
  id: string;
  origin: Point & { z: number };
  yaw?: number;
};
export type SquarePlan = {
  surfaces: readonly Paving[];
  fixtures: readonly Fixture[];
  people: readonly [StationPerson, number, number, number, number][];
};
export type TerminalPlan = {
  signs: readonly (Point & { text: string })[];
  waiting: readonly [StationPerson, number, number][];
  carts: readonly [number, number, number][];
  seats: readonly (Point & { yaw: number })[];
};
export type FootbridgePlan = { landings: readonly { id: string; y: number }[] };
export type CustomStructure =
  | { variant: 'footbridge'; design: FootbridgePlan }
  | import('./road-structures').RoadStructure
  | { variant: 'hall'; design: TerminalPlan }
  | { variant: 'throughHall' | 'stairs'; design: HallPlan }
  | { variant: 'steelArch' | 'steelTruss'; design: BridgePlan }
  | { variant: 'square'; design: SquarePlan };
