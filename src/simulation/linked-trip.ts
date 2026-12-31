import type {
  Command,
  Consist,
  GameState,
  TransferTrip,
} from '../shared/types';
import type { TripLink } from '../shared/linked-types';
import { connectionForService } from '../levels/network/connections';
import { networkLevel } from '../levels/catalog';
import { NEIGHBOURS } from '../levels/network/rail-network';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import { stationLimits } from './station-limits';
import { stationTrackFree } from './station-arrival';
import { consistLength, locate, routeTo } from './track';

const LOCAL_TIME: Command['type'][] = [
  'pause',
  'speed',
  'endDay',
  'emergencyClearance',
];

export function linkedPartner(s: GameState, id: string | null | undefined) {
  return !!id && s.linked?.partner === id;
}

export function linkedArrivals(s: GameState, neighbourId: string) {
  const n = s.network;
  const level = networkLevel(n);
  const station = n.stations?.[0];
  if (!level || !station) return [];
  const connection = connectionForService(
    level.links,
    { neighbour: neighbourId },
    'inbound',
    'freight',
  );
  if (!connection) return [];
  const defaults = station.freightTrackIds.length
    ? station.freightTrackIds
    : station.trackIds;
  return (connection.arrivals ?? defaults).filter(
    (id) =>
      n.edges[id] &&
      !n.edges[id].shuntOnly &&
      !n.lines.some((line) => line.edges.includes(id)),
  );
}

export function tripLink(
  s: GameState,
  neighbourId: string,
): TripLink | undefined {
  if (!linkedPartner(s, neighbourId)) return;
  return {
    accepted: false,
    ready: false,
    departing: false,
    wait: `Wartet auf Zusage aus ${NEIGHBOURS[neighbourId].name}.`,
    arrivals: [],
  };
}

function sharedSchedule(s: GameState, command: Command) {
  switch (command.type) {
    case 'passengerSchedule':
      return s.passenger?.consistId;
    case 'throughSchedule':
    case 'assignLocomotive':
    case 'assignTrainFormation':
      return s[command.service]?.consistId;
  }
}

function localClockBlocked(s: GameState, command: Command) {
  if (
    (s.linked?.regional || s.linked?.freightRun) &&
    (command.type === 'pause' || command.type === 'speed')
  )
    return false;
  return LOCAL_TIME.includes(command.type);
}

export function guardLinked(
  s: GameState,
  own: Consist | undefined,
  command: Command,
) {
  if (!s.linked) return;
  const service = sharedSchedule(s, command);
  if (service && s.linked.plans?.[service])
    throw Error('Fahrplan und Zugbildung sind für beide Bahnhöfe festgelegt.');
  if (localClockBlocked(s, command))
    throw Error('Im gemeinsamen Spiel gilt die gemeinsame Uhr.');
  if (
    command.type === 'saveTransferDraft' &&
    linkedPartner(s, command.draft.neighbourId)
  )
    throw Error('Zum Mitspieler fahren Übergaben ohne Entwurf.');
  if (
    (command.type === 'requestNeighbourWagons' ||
      command.type === 'requestStockTransfer') &&
    linkedPartner(s, command.neighbourId)
  )
    throw Error('Wagen vom Mitspieler kommen nur mit seinen Zügen.');
  if (
    s.transfers.trips.some((t) => t.link?.departing && t.consistId === own?.id)
  )
    throw Error('Der Zug geht gerade auf die Strecke über.');
}

function haltOn(s: GameState, c: Consist, edgeId: string) {
  const front = locate(s.network, c.path, c.head);
  const middle = s.network.edges[edgeId].geometry.length / 2;
  const route = routeTo(s.network, front, edgeId, middle, true);
  if (!route || route.legs.some((leg) => s.network.edges[leg.edgeId].shuntOnly))
    return null;
  const direction = route.legs.at(-1)!.direction;
  const { low, high } = stationLimits(s.network, edgeId);
  if (high - low < consistLength(s, c) + 2 * SIGNAL_STOP_DISTANCE) return null;
  const distance =
    direction === 1 ? high - SIGNAL_STOP_DISTANCE : low + SIGNAL_STOP_DISTANCE;
  return { edgeId, distance, route: route.distance };
}

export function linkedHalt(s: GameState, c: Consist, arrivals: string[]) {
  return arrivals
    .filter((edgeId) => stationTrackFree(s, c, edgeId))
    .map((edgeId) => haltOn(s, c, edgeId))
    .filter((halt) => halt !== null)
    .sort((a, b) => a.route - b.route)[0];
}

export function linkedHaltReached(
  s: GameState,
  trip: TransferTrip,
  c: Consist,
) {
  const { edgeId } = locate(s.network, c.path, c.head);
  return !c.journey && trip.link!.arrivals.includes(edgeId) ? edgeId : null;
}

export function requestRegionalFreight(
  s: GameState,
  command: Extract<Command, { type: 'regionalFreight' }>,
) {
  const run = s.linked?.freightRun;
  const phase = command.action === 'send' ? 'ready' : 'empty';
  if (!run || run.phase !== phase || run.requested)
    throw Error('Keine passende Übergabe bereit.');
  run.requested = command.action;
  s.paused = false;
}
