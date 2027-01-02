import { placeRegionalStock } from './region-stock';
import { operatingRegion } from '../levels/regions';
import { SERVICE_START as START_TIME } from './service-day';
import { initialLineBlocks, initialTrainNumbers } from './service-start';
import { SAVE_VERSION } from '../shared/save-version';
import { startProgram } from './service-program';
import { networkLevel } from '../levels/catalog';
import type { IndustryConfig } from './industries';
import { stationStock } from './station-stock';
import { initialSwitchPositions } from '../shared/switch-labels';
import { sandCapacity } from './level-depot';
import { alignTable } from './turntable';
import { initialLedger } from './ledger';
import { placeInitialNeighbourStock } from './neighbour-start-stock';
import { seedEconomy } from './world-economy';
import { initialEconomy } from './economy-state';
import type { Consist, GameState, Network } from '../shared/types';
import { checkLevelPlan } from './level-validation';
import { stationDefinition, type StationDefinition } from './world-stations';
import { defaultStation } from '../shared/district';
export type { StationDefinition } from './world-stations';

export { passengerFleet, visitingFleet } from './world-fleet';

function startupEvent(message: string): GameState['events'][number] {
  return {
    id: 0,
    time: START_TIME,
    message,
    kind: 'info',
  };
}

function initialBlockPosts(network: Network) {
  const posts = network.signals.flatMap((sig) =>
    sig.blockPost ? [sig.blockPost] : [],
  );
  return [...new Set(posts)].map((id) => ({ id, automatic: true }));
}

function operations(network: Network) {
  return {
    ledger: initialLedger(),
    radioClearedAt: -1,
    nextId: 4,
    purchases: [],
    workshop: { queue: [], sand: sandCapacity(network) },
    shunting: [],
    shuntPermits: [],
    transfers: {
      serial: 0,
      drafts: [],
      wagonRequests: [],
      trips: [],
      pickups: [],
      wagonDestinations: {},
      parkedWagons: [],
    },
  };
}

export function networkState(
  network: Network,
  vehicles: GameState['vehicles'],
  consists: Consist[],
  sites: IndustryConfig[] = [],
  message = 'Betriebsstelle bereit.',
): GameState {
  return {
    version: SAVE_VERSION,
    switchDefaults: initialSwitchPositions(network),
    blockPosts: initialBlockPosts(network),
    lineBlocks: initialLineBlocks(network),
    preparedRoutes: [],
    trainNumbers: initialTrainNumbers(START_TIME),
    timetable: { entries: [], precedence: null },
    interlockingMode: 'manual',
    orders: [],
    economy: initialEconomy(START_TIME, sites),
    ...operations(network),
    seed: 294691,
    time: START_TIME,
    speed: 1,
    paused: false,
    network,
    vehicles,
    reservations: [],
    consists,
    events: [startupEvent(message)],
  };
}

export function stationState(
  level: StationDefinition,
  network: Network,
  fixed: boolean,
  stock?: Pick<GameState, 'vehicles' | 'consists'>,
) {
  if (networkLevel(network)?.id !== level.id)
    throw Error('Gleisnetz passt nicht zum Stationslevel.');

  const { vehicles, consists } =
    stock ?? stationStock(network, level.stock, fixed);
  const s = networkState(
    network,
    vehicles,
    consists,
    level.sites,
    fixed ? (level.timetableMessage ?? level.message) : level.message,
  );
  s.levelId = level.id;
  checkLevelPlan(level, s);
  if (level.depot?.table) {
    alignTable(network, 0, true);
    s.turntable = { angle: 0, target: 0 };
  }
  return s;
}

export function initializeLevel(
  level: StationDefinition,
  fixed: boolean,
  linked?: GameState['linked'],
  region?: GameState['region'],
) {
  const network = level.network();
  const s = stationState(level, network, fixed);
  if (region) s.region = region;
  if (linked) s.linked = linked;
  s.interlockingMode = level.interlockingMode;
  s.paused = level.paused;
  if (s.region && operatingRegion(s).openingStock) placeRegionalStock(s);
  else placeInitialNeighbourStock(s);
  seedEconomy(s);
  startProgram(s, fixed);
  return s;
}
export const falkenried = () => stationDefinition(defaultStation);
export function createWorld(): GameState {
  return initializeLevel(stationDefinition(defaultStation), false);
}
