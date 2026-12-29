import type { Point, LoadingSite } from '../shared/types';

export type Origin =
  'world' | 'quay' | 'quayEnd' | 'northQuay' | { node: string };
export type Location = Point & { origin?: Origin; z?: number; angle?: number };
export type StationSize = 'small' | 'medium' | 'large';
export type StructureInput =
  import('../rendering/structure-models').StructureInput;
export type StructureSpec =
  import('../rendering/structure-models').StructureSpec;
export type Structure = import('../rendering/structure-models').StructureModel;
type Building =
  | { kind: 'station'; size: StationSize; site: Location; porch?: boolean }
  | (StructureSpec & {
      kind: 'structure';
      site: Omit<Location, 'z'> & { z?: number | 'apron' };
      scenery?: boolean;
      stockDisplay?: string;
    })
  | {
      kind: 'sawmill' | 'goodsShed';
      building: string;
      site: Location;
    }
  | { kind: 'engineShed' | 'waterTower'; site: Location }
  | { kind: 'roundhouse'; apron?: Point[] }
  | { kind: 'quarry'; building: string; tracks: readonly [LoadingSite] }
  | RampObject;
export type RampObject = {
  kind: 'ramp';
  id: string;
  track: LoadingSite;
  slope?: 'start' | 'end';
  timber?: {
    track: LoadingSite;
    offset: number;
    depth: number;
    piles: readonly (Point & { rows: number; halfLength: number })[];
  };
  bunker?: { track: LoadingSite; offset: number; inset: number; bays?: number };
};
export type LevelObject = Building & { tracks?: readonly string[] };
export type Yard = {
  tracks: { edge: string; last?: number; maxX?: number }[];
  apron?: Point[];
} & (
  | { facility: 'sawmill' | 'quarry'; building: string }
  | { facility: 'coaling'; crane: string }
  | { facility?: undefined }
);

export const objectKeys = {
  station: (size: string) => 'station:' + size,
  structure: (variant: string) => 'westhafen:' + variant,
  sawmill: 'sawmill',
  goodsShed: 'worker-house:goods-shed',
  engineShed: 'engine-shed:complete',
  waterTower: 'water-tower:complete',
  quarry: 'quarry',
  roundhouse: ['turntable:24', 'engine-shed:roundhouse'] as const,
  ramp: 'goods:kwRamp',
};
export function catalogueKeys(object: LevelObject) {
  if (object.kind === 'station') return [objectKeys.station(object.size)];
  if (object.kind === 'structure')
    return [objectKeys.structure(object.variant)];
  if (object.kind === 'roundhouse') return objectKeys.roundhouse;
  return [objectKeys[object.kind]];
}
export type DiamondPlan = {
  tracks: readonly [string, string];
  reach: number;
} & (
  { kind: 'diamond' } | { kind: 'scissors'; outer: readonly [string, string] }
);

export type Facilities = {
  diamonds?: readonly DiamondPlan[];
  cleaning?: readonly import('./depot').CleaningPlan[];
  cranes?: readonly import('./depot').CranePlan[];
  platforms?: readonly import('./platforms').PlatformPlan[];
  objects: readonly LevelObject[];
  yards?: readonly Yard[];
};
