import { orderFor, syncCargoVehicle } from './cargo';
import type { Consist, GameState, Network, Vehicle } from '../shared/types';
import { buildTurnouts, findCrossings, geometryIssues } from './trackwork';
import { buildTracks, emptyNetwork } from './world-network';
import { buildInterlockings, buildSwitches } from './world-switches';
import { buildSignals } from './world-signals';
import { buildStopMarkers } from './world-stop-markers';
import { initialFleet } from './world-fleet';

export { passengerFleet, visitingFleet } from './world-fleet';

const START_TIME = 8 * 3600;

function createNetwork(): Network {
  const network = emptyNetwork();
  buildTracks(network);
  network.switches = buildSwitches();
  network.interlockings = buildInterlockings();
  network.turnouts = buildTurnouts(network);
  network.crossings = findCrossings(network);
  const issues = geometryIssues(network);
  if (issues.length) throw Error(issues.join('; '));
  network.signals = buildSignals(network);
  network.stopMarkers = buildStopMarkers(network);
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

function initialOrders(vehicles: Record<string, Vehicle>) {
  const orders = Object.values(vehicles)
    .filter((v) => v.kind === 'wagon')
    .map((v) => orderFor(v));
  for (const order of orders)
    syncCargoVehicle(vehicles[order.vehicleId], order);
  return orders;
}

function startupEvent(): GameState['events'][number] {
  return {
    id: 0,
    time: START_TIME,
    message: 'Betriebsstelle Falkenried ist betriebsbereit.',
    kind: 'info',
  };
}

function initialBlockPosts() {
  return ['Bk', 'Bkw'].map((id) => ({ id, automatic: true }));
}

function initialLineBlocks(): GameState['lineBlocks'] {
  return (['east', 'west'] as const).map((id) => ({
    id,
    direction: 'inbound',
    returning: null,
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
    goods: 0,
    special: 0,
  };
}

export function createWorld(): GameState {
  const network = createNetwork();
  const vehicles = initialFleet();
  const orders = initialOrders(vehicles);
  return {
    version: 32,
    blockPosts: initialBlockPosts(),
    lineBlocks: initialLineBlocks(),
    preparedRoutes: [],
    trainNumbers: initialTrainNumbers(),
    timetable: { entries: [], precedence: null },
    interlockingMode: 'manual',
    orders,
    seed: 294691,
    time: START_TIME,
    speed: 1,
    paused: false,
    network,
    vehicles,
    reservations: [],
    consists: initialConsists(),
    events: [startupEvent()],
    nextId: 4,
  };
}
