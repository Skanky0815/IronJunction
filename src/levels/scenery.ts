import type { VegetationSite } from '../rendering/vegetation-layout';
import type { Network, Point } from '../shared/types';
import type { WorkerHouseVariant } from '../rendering/worker-house-layout';
import type { StructureInput, StructureSpec } from './objects';
export type Frontage = [
  WorkerHouseVariant,
  'n' | 's' | 'w' | 'e',
  number,
  number,
];
export type Settlement = {
  meadows?: Point[][];
  detail?: import('./terrain').Bounds;

  fronts: Frontage[];
  yard: number;
  estateYard: number;
  workers: (Point & {
    variant: WorkerHouseVariant;
    angle: number;
    paths: number[];
    gate: number;
    pathEnd: number;
  })[];
  lamps: Point[];
  trees: Pick<VegetationSite, 'kind' | 'x' | 'y' | 'scale' | 'pose'>[];
  furniture: (Point & {
    variant: WorkerHouseVariant;
    angle: number;
    z?: number;
  })[];
  urban?: Town;
  toilet?: Point;
  streets: SettlementStreet[];
  plazas: { left: number; top: number; right: number; bottom: number }[];
};

export type VillageSite = [WorkerHouseVariant, number, number, number];
export type Farmland = {
  fields: number[][];
  roads: [number[], number][];
  drives: [number[], number][];
};
export type Woods = {
  treeSpacing?: number;
  track: string;
  seed: number;
  length: number;
  margins: number[][];
  row: number[];
  orchardX: number[];
  orchardY: number[];
  hedge: number[];
};
import type {
  TerrainLayout,
  TerrainBounds,
} from '../rendering/terrain/terrain-weights';
export type TownRow = Point & { index: number; back: boolean };
export type GardenRow = Point & { widths: number[]; z: number };
export type TracksideTrees = {
  trees: Point[];
  height: number;
  divide: number;
  species: readonly import('../rendering/tree-study-model').TreeStudySpecies[];
  wires: { from: number; to: number; y: number }[];
};
export type Meadow = {
  bounds: TerrainBounds;
  height: (p: Point) => number;
  spots: Point[];
  paths: TerrainLayout['paths'];
  areas: TerrainLayout['areas'];
  step: number;
  fade: number;
  lit: boolean;
};
export type ShrubGroup = {
  origin: Point;
  sites: (Point & { kind: 'bramble' | 'hazel'; z: number })[];
};
export type GardenLane = {
  x: number;
  y: number;
  width: number;
  sides: number[];
  trees: (Point & { species: 'maple' | 'beech'; scale: number; yaw: number })[];
};
export type LandscapeItem =
  | { kind: 'meadow'; area: Meadow }
  | {
      kind: 'grove';
      trees: { p: Point; index: number; z: number; size: number }[];
    }
  | { kind: 'shrubs'; group: ShrubGroup }
  | { kind: 'allotments'; rows: GardenRow[] }
  | { kind: 'trackside'; belt: TracksideTrees }
  | { kind: 'townHouses'; housing: TownHousing; z: number }
  | { kind: 'lightPools'; points: (Point & { z: number })[] }
  | { kind: 'gardenLane'; lane: GardenLane };
export function pastureKind(index: number) {
  if (index % 6 === 3) return 'pasture-sheep';
  return index % 2 ? 'pasture-horse' : 'pasture-cow';
}

export type Decoration =
  | LandscapeItem
  | {
      kind: 'courts';
      shops: string[];
      fronts: { x: number; y: number; back: boolean }[];
    }
  | {
      kind: 'woodlots';
      woods: number[][];
      paths: import('../rendering/terrain/terrain-weights').TerrainLayout['paths'];
    }
  | { kind: 'pastures'; paddocks: number[][]; stacks: number[][] }
  | { kind: 'farms'; farms: number[][] }
  | (StructureSpec & {
      kind: 'model';
      p: Point;
      angle: number;
      z: number | 'apron';
    })
  | {
      kind: 'house';
      variant: WorkerHouseVariant;
      p: Point;
      angle: number;
      z: number;
      paths: boolean;
    }
  | { kind: 'paving'; p: Point; width: number; depth: number; z: number }
  | { kind: 'tree'; p: Point; index: number; z: number; size: number }
  | { kind: 'lamps'; points: Point[] };
export type Scenery = {
  views?: Record<string, Point & { zoom: number }>;
  layout?: (network: Network) => Decoration[];
  farmland?: Farmland;
  woods?: Woods;
  forest?: boolean;
  forestBelts?: (Point & { scale: number; pose: number })[];
  settlement?: Settlement;
  fields?: number[][];
  roads?: import('./roads').Roads;
  telegraph?: TelegraphRun[][];
  clearings?: { left: number; right: number; top: number; bottom: number }[];
  waterfront?: boolean;
  quayCranes?: (
    quay: import('../shared/types').Quay,
  ) => readonly import('./quay').QuayCrane[];
};
export class Layout {
  readonly items: Decoration[] = [];
  constructor(readonly network: Network) {}
  model(input: StructureInput, p: Point, angle = 0, z: number | 'apron' = 0) {
    const spec = typeof input === 'string' ? { variant: input } : input;
    this.items.push({ kind: 'model', ...spec, p, angle, z });
  }
  house(
    variant: WorkerHouseVariant,
    p: Point,
    angle: number,
    z = 0.012,
    paths = true,
  ) {
    this.items.push({ kind: 'house', variant, p, angle, z, paths });
  }
  pave(p: Point, width: number, depth: number, z = 0.038) {
    this.items.push({ kind: 'paving', p, width, depth, z });
  }
  plant(p: Point, index: number, z: number, size: number) {
    this.items.push({ kind: 'tree', p, index, z, size });
  }
  lamps(points: Point[]) {
    this.items.push({ kind: 'lamps', points });
  }
  meadow(
    bounds: TerrainBounds,
    height: Meadow['height'],
    spots: Point[],
    paths: Meadow['paths'],
    areas: Meadow['areas'] = [],
    step = 1,
    fade = 24,
    lit = false,
  ) {
    this.items.push({
      kind: 'meadow',
      area: { bounds, height, spots, paths, areas, step, fade, lit },
    });
  }
  grove(spots: Point[], height: Meadow['height']) {
    this.items.push({
      kind: 'grove',
      trees: spots.map((p, index) => ({ p, index, z: height(p), size: 1 })),
    });
  }
}

export type TelegraphRun = {
  edge: string;
  from: number;
  trim: number;
  connection?: { box: string; side: 1 | -1; poles: [number, number][] };
};

export type SettlementStreet = {
  x: number;
  y: number;
  width: number;
  depth: number;
  approach?: number;
};
export type TownRect = [x: number, y: number, width: number, depth: number];
export type Oval = Point & { rx: number; ry: number };
export type TownPlaza = {
  outline: Point[];
  island?: { outer: Oval; pit?: Oval };
};
export type TownPaving = {
  roads?: TownRect[];
  junctions?: TownRect[];
  walks?: TownRect[];
  curbs?: TownRect[];
  corners?: Point[][];
  plazas?: TownPlaza[];
  innWalk?: boolean;
  toiletWalkFrom?: number;
};
export type Town = {
  blocks: {
    left: number;
    top: number;
    width: number;
    height: number;
    across: number;
    along: number;
    seed: number;
    shops?: { left?: string; right?: string; front?: Record<number, string> };
    lamps?: Point[];
  }[];
  rows: {
    x: number;
    y: number;
    count: number;
    dx: number;
    dy?: number;
    angle: number;
    signs?: Record<number, string>;
    seed?: number;
  }[];
  buildings: [number, number, number, 'corner' | 'row', number, string?][];
  lamps: Point[];
  replace: WorkerHouseVariant[];
  frontages?: { rows: TownRow[]; shops: string[] };
  paving?: TownPaving;
  infill?: (Point & { angle: number })[];
};

export type TownHousing = Partial<
  Pick<Town, 'rows' | 'blocks' | 'buildings' | 'frontages'>
>;
