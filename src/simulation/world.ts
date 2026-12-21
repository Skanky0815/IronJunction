import { initialSwitchPositions } from '../shared/switch-labels';
import { SAND_STOCK } from './sand-service';
import { initialLedger } from './ledger';
import { placeInitialNeighbourStock } from './neighbour-start-stock';
import { seedEconomy } from './world-economy';
import { initialEconomy } from './economy-state';
import type { Consist, GameState, Network } from '../shared/types';
import { buildTurnouts, findCrossings, geometryIssues } from './trackwork';
import { buildTracks, emptyNetwork } from './world-network';
import { buildInterlockings, buildSwitches } from './world-switches';
import { buildSignals } from './world-signals';
import { buildStopMarkers } from './world-stop-markers';
import { buildPortals } from './world-portals';
import { portalIssues } from './portals';
import { buildLines, lineIssues } from './world-lines';
import { buildStations } from './world-stations';
import { initialFleet } from './world-fleet';

export { passengerFleet, visitingFleet } from './world-fleet';

const START_TIME = 8 * 3600;

function createNetwork(): Network {
  const network = emptyNetwork();
  buildTracks(network);
  network.switches = buildSwitches();
  network.interlockings = buildInterlockings();
  network.turnouts = buildTurnouts(network);
  network.crossings = findCrossings(network).map((c) =>
    c.members.some((m) => m.edgeId === 'ekwLead')
      ? { ...c, name: 'EKW Westkopf', slip: 'ekwSlip' }
      : c,
  );
  const issues = geometryIssues(network);
  if (issues.length) throw Error(issues.join('; '));
  network.signals = buildSignals(network);
  network.stopMarkers = buildStopMarkers(network);
  network.lines = buildLines();
  network.portals = buildPortals(network);
  network.stations = buildStations();
  const linked = [
    ...lineIssues(network),
    ...portalIssues(
      network,
      network.lines.map((line) => line.id),
    ),
  ];
  if (linked.length) throw Error(linked.join('; '));
  return network;
}

function parkedConsist(
  id: string,
  vehicleIds: string[],
  edgeId: string,
  head: number,
  status: string,
): Consist {
  return {
    movementMode: 'shunt',
    id,
    vehicleIds,
    path: [{ edgeId, direction: 1 }],
    head,
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    status,
  };
}

function initialConsists(): Consist[] {
  return [
    parkedConsist('c1', ['lok-01'], 'west', 160, 'Bereit'),
    parkedConsist(
      'c2',
      ['wagen-01', 'wagen-02', 'wagen-03'],
      'g2',
      235,
      'Abgestellt',
    ),
    parkedConsist(
      'c3',
      ['wagen-04', 'wagen-05', 'wagen-06'],
      'g3',
      350,
      'Abgestellt',
    ),
  ];
}

function startupEvent(): GameState['events'][number] {
  return {
    id: 0,
    time: START_TIME,
    message: 'Betriebsstelle Falkenried ist betriebsbereit.',
    kind: 'info',
  };
}

function initialBlockPosts(network: Network) {
  const posts = network.signals.flatMap((sig) =>
    sig.blockPost ? [sig.blockPost] : [],
  );
  return [...new Set(posts)].map((id) => ({ id, automatic: true }));
}

function initialLineBlocks(network: Network): GameState['lineBlocks'] {
  return network.lines
    .map((line) => line.id)
    .sort((a, b) => a.localeCompare(b))
    .map((id) => ({
      id,
      direction: 'neutral' as const,
      trains: [],
      offers: [],
      requests: [],
      accepted: [],
      arrivals: [],
    }));
}

function initialTrainNumbers() {
  return {
    day: Math.floor(START_TIME / 86400),
    passenger: 0,
    freight: 0,
    express: 0,
    rapid: 0,
    goods: 0,
    special: 0,
  };
}

function operations() {
  return {
    ledger: initialLedger(),
    purchases: [],
    workshop: { queue: [], sand: SAND_STOCK },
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
): GameState {
  return {
    version: 114,
    switchDefaults: initialSwitchPositions(network),
    blockPosts: initialBlockPosts(network),
    lineBlocks: initialLineBlocks(network),
    preparedRoutes: [],
    trainNumbers: initialTrainNumbers(),
    timetable: { entries: [], precedence: null },
    interlockingMode: 'manual',
    orders: [],
    economy: initialEconomy(START_TIME),
    ...operations(),
    seed: 294691,
    time: START_TIME,
    speed: 1,
    paused: false,
    network,
    vehicles,
    reservations: [],
    consists,
    events: [startupEvent()],
    radioClearedAt: -1,
    nextId: 4,
  };
}

export function createWorld(): GameState {
  const s = networkState(createNetwork(), initialFleet(), initialConsists());
  placeInitialNeighbourStock(s);
  seedEconomy(s);
  return s;
}
