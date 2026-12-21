import type { Point, TrackGeometry } from '../shared/types';
import type { CrossingPlan } from './roads';
export type PortalPlan = {
  halfWidth: number;
  halfDepth: number;
  outerHalfWidth: number;
  spring: number;
  rise: number;
  top: number;
};
export type StreetPlan = {
  axis: TrackGeometry;
  width: number;
  height: number;
  sidewalkHeight?: number;
  grade?: (x: number, y: number) => number;
  sidewalks: readonly {
    side: 1 | -1;
    width: number;
    start?: number;
    end?: number;
  }[];
  lamps?: readonly Point[];
};
export type YardLane = Point & { length: number; width: number; top: number };
export type GatePlan = {
  width: number;
  spacing: number;
  paving: NonNullable<CrossingPlan['paving']>;
};
export type AccessPlan = {
  streets: readonly StreetPlan[];
  lanes: readonly YardLane[];
  crossing?: GatePlan;
};
export type RoadStructure =
  | { variant: 'portal'; design: PortalPlan }
  | { variant: 'street'; design: StreetPlan }
  | { variant: 'access'; design: AccessPlan };
