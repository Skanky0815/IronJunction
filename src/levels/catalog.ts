import type { Scenery } from './scenery';
import type { Facilities } from './objects';
import type { StockDisplay } from './stock-displays';
import type { StationVoices } from './voices';
import type { NetworkTimetable } from './network/timetable';
import { directionalPortals } from './network/connections';
import type { StationLinks } from './network/rail-network';
import type { LoadingPlan } from './loading';
import type { StockPlan } from './stock';
import type { Railway } from '../shared/railways';
import type {
  Network,
  IndustryId,
  Point,
  GameState,
  Station,
  ServiceId,
  ThroughServiceId,
  TravelDirection,
} from '../shared/types';
import type { Plan } from '../shared/level-interlocking';
import type { Duty } from '../simulation/level-services';
import type { FreightPlan } from '../simulation/level-freight';
import type { IndustryConfig } from '../simulation/industry-config';
import type { Depot } from './depot';
import {
  registerNeighbours,
  type VirtualStation,
} from './network/rail-network';
import { levels } from './registry';
import { forestTerminal } from './kleinwalde/regional';

export type CounterPlan = {
  services: readonly { at: number; number: number }[];
  platform?: {
    track: string;
    direction: 1 | -1;
    offset: number;
    exit: 'west' | 'east';
    lead: number;
  };
};
export type LevelData = {
  regional?: import('./regions/definition').StationOperation;
  neighbour: VirtualStation;
  linkedStart?: Partial<
    Record<
      StationKey,
      Pick<import('./network/linked-pair').Side, 'shipment' | 'extra'>
    >
  >;
  yard?: import('./network/virtual-yards').Yard;
  tutorial?: import('./tutorial').TutorialPlan;
  voices: StationVoices;
  counter?: CounterPlan;
  id: StationKey;
  station: Station;
  layout: {
    tracks: () => Network;
    crossings?: (crossings: Network['crossings']) => Network['crossings'];
    equipment: (network: Network) => void;
    tight?: string[];
  };
  map: Facilities & {
    interlockingBuildings?: Readonly<
      Record<string, import('./interlocking-buildings').InterlockingBuilding>
    >;
    markings?: import('./markings').MapMarkings;
    terrain: import('./terrain').Terrain;
    yardFills?: Point[][];
    sandGround?: Point[][];
    wireUnderpasses?: Readonly<Record<string, { edge: string; side: 1 | -1 }>>;
    bed?: {
      base: 'sand' | 'ballast';
      exceptions: readonly string[];
      transitions: Record<string, 'start' | 'end'>;
      limits?: readonly {
        node: string;
        turnoutEdge?: string;
        offset: number;
        edges: string[];
        reverse?: string[];
      }[];
    };
    scenery: Scenery;
    loadingHits?: readonly { id: IndustryId; inner: number; outer: number }[];
  };
  camera: {
    portalLimits?: Record<string, { axis: 'x' | 'y'; boundary: number }>;
    start?: { point: Point } | { edge: string; fromEnd: number; span: number };
    rotation?: number;
    fit?: { point: Point; width?: number; minimum?: number };
    approach?: import('./terrain').ApproachView;
    overview?: { point: { x: number; y: number }; scale: number };
    boxes: string[];
    blocks?: string[];
    keys: Record<string, string>;
    areas?: readonly {
      id: IndustryId;
      padding?: number;
      x: number;
      y: number;
      w: number;
      h: number;
    }[];
    depotSite?: IndustryId;
  };
  stock: StockPlan;
  stockDisplays: readonly StockDisplay[];
  message: string;
  timetableMessage?: string;
  interlockingMode: GameState['interlockingMode'];
  paused: boolean;
  kind: string;
  menu: {
    order: number;
    unfinished?: true;
    preview?: `${string}.webp`;
    startLabel?: string;
    tutorial?: { id: string; label: string };
    title: string;
    description: string;
    region: Railway;
    connections: string;
    complexity: string;
  };
  defaultPlatforms?: { west: string; east: string };
  runAround?: { edgeId: string; direction: 1 | -1 };
  links: StationLinks;
  timetable: NetworkTimetable;
  loading: LoadingPlan;
  partners?: IndustryConfig[];
  sites: IndustryConfig[];
  timing?: {
    direction: TravelDirection;
    directions?: Partial<Record<ServiceId, TravelDirection>>;
    approach: number;
    goods: number;
  };
  duties: readonly Duty[];
  overtaking?: Partial<
    Record<
      ThroughServiceId,
      {
        windowSeconds: number;
        priority: readonly ThroughServiceId[];
      }
    >
  >;
  freight: FreightPlan;
  depot: Depot | null;
  shunting: { extra: string[]; pullOut: string[] };
  interlocking: Plan;
};
export type StationKey = keyof typeof levels;
export const stationKeys = Object.keys(levels) as readonly StationKey[];
export const stationLevels = stationKeys.map((id) => {
  const level = levels[id];
  if (level.id !== id) throw Error('Abweichende Levelkennung für ' + id);
  return level;
});
registerNeighbours(stationLevels);
const byStation = new Map(stationLevels.map((l) => [l.station.id, l]));
if (byStation.size !== stationLevels.length)
  throw Error('Doppelte Stationskennung');
export const forestTerminus = forestTerminal(levels.kleinwalde);
byStation.set(forestTerminus.station.id, forestTerminus);
export function networkLevel(network: Network) {
  const station = network.stations?.[0];
  return station && byStation.get(station.id);
}
import { districtLevel } from './network/regional-sites';
export function stateLevel(s: GameState) {
  if (s.region && s.levelId) return districtLevel(levelData(s.levelId));

  if (
    s.levelId === 'kleinwalde' &&
    s.network.stations?.[0]?.id === forestTerminus.station.id
  )
    return forestTerminus;
  return s.levelId ? levelData(s.levelId) : networkLevel(s.network);
}
export function levelStock(s: GameState) {
  const level = stateLevel(s);
  if (!level) throw Error('Keine Fahrzeugdaten ohne Stationslevel.');
  return level.stock;
}
export function levelData(id: StationKey): LevelData {
  if (Object.hasOwn(levels, id)) return levels[id];
  throw Error('Unbekanntes Stationslevel.');
}
export function buildStation(id: StationKey) {
  const level = levelData(id);
  const station = structuredClone(level.station);
  const portals = directionalPortals(level.links);
  if (portals) station.servicePortals = portals;
  return station;
}

export function facilities(n: Network): Facilities | undefined {
  return (
    networkLevel(n)?.map ??
    (n.stations?.length ? undefined : n.isolatedFacilities)
  );
}
