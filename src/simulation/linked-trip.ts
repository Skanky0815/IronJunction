import type {
  Command,
  Consist,
  GameState,
  TransferTrip,
} from '../shared/types';
import type { TripLink } from '../shared/linked-types';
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
  return (
    networkLevel(s.network)?.links.connections.find(
      (c) => c.neighbour === neighbourId,
    )?.arrivals ??
    s.network.stations?.[0]?.freightTrackIds ??
    []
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

export function guardLinked(
  s: GameState,
  own: Consist | undefined,
  command: Command,
) {
  if (!s.linked) return;
  if (LOCAL_TIME.includes(command.type))
    throw Error('Im gemeinsamen Spiel gilt die gemeinsame Uhr.');
  if (
    command.type === 'saveTransferDraft' &&
    linkedPartner(s, command.draft.neighbourId)
  )
    throw Error('Zum Mitspieler fahren Übergaben ohne Entwurf.');
  if (
    command.type === 'requestNeighbourWagons' &&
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
  if (!route) return null;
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
