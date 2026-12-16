import type { Consist, GameState, TransferTrip } from '../shared/types';
import { neighbourYard, type YardTrack } from './neighbour-yard-layout';
import { COUPLER_GAP, consistLength } from './track';
import { arrivalRoute, yardRouteFree } from './neighbour-yard-routes';
import { portalNeighbour } from './line-run';

export function usesReceivingTrack(s: GameState, trip: TransferTrip) {
  return (
    trip.phase !== 'entering' &&
    !s.lineBlocks.some((line) =>
      line.trains.some(
        (train) =>
          train.consistId === trip.consistId && train.direction === 'inbound',
      ),
    )
  );
}

export function freightYardTrack(s: GameState, neighbourId: string) {
  const freight = s.freight;
  if (
    freight?.phase !== 'scheduled' ||
    freight.collectionOrigin !== neighbourId ||
    s.lineBlocks.some((line) =>
      line.trains.some((t) => t.consistId === freight.consistId),
    )
  )
    return undefined;
  return freight.yardTrack;
}

function stationTrips(s: GameState, trip: TransferTrip) {
  return s.transfers.trips.filter(
    (other) =>
      other !== trip &&
      other.neighbourId === trip.neighbourId &&
      other.tracks &&
      usesReceivingTrack(s, other),
  );
}

function reservedLength(s: GameState, trip: TransferTrip, trackId: string) {
  return stationTrips(s, trip)
    .filter(
      (other) =>
        (other.phase === 'ordered' || other.phase === 'departed') &&
        other.tracks?.setOut === trackId,
    )
    .reduce(
      (length, other) => length + setOutLength(s, other) + COUPLER_GAP,
      0,
    );
}

function parkedLength(s: GameState, trip: TransferTrip, trackId: string) {
  return s.transfers.parkedWagons
    .filter(
      (w) =>
        w.neighbourId === trip.neighbourId &&
        (w.track === trackId || w.move?.to === trackId),
    )
    .reduce(
      (length, w) => length + s.vehicles[w.vehicleId].length + COUPLER_GAP,
      0,
    );
}

function setOutLength(s: GameState, trip: TransferTrip) {
  const vehicleIds =
    trip.note?.filter((w) => w.setOut).map((w) => w.vehicleId) ?? [];
  return vehicleIds.length ? consistLength(s, { vehicleIds }) : 0;
}

export function legacyOccupancy(s: GameState, neighbourId: string) {
  const planned = new Set(
    s.transfers.trips.filter((t) => t.tracks).map((t) => t.consistId),
  );
  const ports = s.network.portals.filter(
    (p) => portalNeighbour(p) === neighbourId,
  );
  return s.lineBlocks
    .filter((line) => ports.some((p) => p.lineId === line.id))
    .reduce(
      (total, line) =>
        total +
        line.arrivals.filter((a) => a.until > s.time).length +
        line.accepted.filter((id) => !planned.has(id)).length,
      0,
    );
}

export function transferTrackChoice(
  s: GameState,
  trip: TransferTrip,
  c: Consist,
) {
  const layout = neighbourYard(trip.neighbourId);
  const busy = new Set(
    stationTrips(s, trip).map((other) => other.tracks!.receiving),
  );
  const freight = freightYardTrack(s, trip.neighbourId);
  if (freight) busy.add(freight);
  const receiving = receivingTracks(s, trip, c, layout, busy);
  const length = setOutLength(s, trip);
  for (const track of receiving) {
    if (!length) return { receiving: track.id, setOut: null };
    const separate = separateSetOut(s, trip, layout, busy, track.id, length);
    if (separate) return { receiving: track.id, setOut: separate.id };
    if (track.roles.includes('setOut') && canSetOutAtRear(trip))
      return { receiving: track.id, setOut: track.id };
  }
  return receiving.length ? 'no-set-out-track' : 'no-receiving-track';
}

function receivingTracks(
  s: GameState,
  trip: TransferTrip,
  c: Consist,
  layout: readonly YardTrack[],
  busy: ReadonlySet<string>,
) {
  const free = layout.filter(
    (g) =>
      !busy.has(g.id) &&
      parkedLength(s, trip, g.id) === 0 &&
      reservedLength(s, trip, g.id) === 0,
  );
  const extra = legacyOccupancy(s, trip.neighbourId);
  return free
    .filter((g) => arrivalRoute(s, trip, g.id))
    .slice(extra)
    .filter((g) => g.length >= consistLength(s, c));
}

function separateSetOut(
  s: GameState,
  trip: TransferTrip,
  layout: readonly YardTrack[],
  busy: ReadonlySet<string>,
  receiving: string,
  length: number,
) {
  const candidates =
    trip.neighbourId === 'lindenau'
      ? [
          ...layout.filter((g) => g.id === 'L4'),
          ...layout.filter((g) => g.id !== 'L4'),
        ]
      : layout;
  return candidates.find(
    (g) =>
      g.id !== receiving &&
      !busy.has(g.id) &&
      yardRouteFree(s, trip.neighbourId, receiving, g.id) &&
      (g.roles.includes('setOut') ||
        (g.roles.includes('park') && !g.roles.includes('receive'))) &&
      g.length - parkedLength(s, trip, g.id) - reservedLength(s, trip, g.id) >=
        length,
  );
}

function canSetOutAtRear(trip: TransferTrip) {
  const note = trip.note ?? [];
  const first = note.findIndex((w) => w.setOut);
  return first >= 0 && note.slice(first).every((w) => w.setOut);
}
