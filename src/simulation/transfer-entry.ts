import { receivingYard } from './port-yard';
import { linkedHalt } from './linked-trip';
import { stopBoard } from './stop-markers';
import type { Consist, GameState, TransferTrip } from '../shared/types';
import { stationArrival, stationOf } from './station-arrival';
import { arrivalMarker } from './station-limits';
import { consistLength, locate } from './track';
import { trafficQuiet, trafficWait } from './traffic';
import { trainLabel } from './train-numbers';

export const NO_ENTRY_TRACK = 'Kein freies Übergabegleis.';

export function stationHaltReached(s: GameState, c: Consist) {
  const station = stationOf(s.network);
  const front = locate(s.network, c.path, c.head);
  const tracks =
    c.train?.category === 'Dg'
      ? station.freightTrackIds
      : [...station.trackIds, ...station.freightTrackIds];
  if (!tracks.includes(front.edgeId) || c.journey) return null;
  const marker = stopBoard(s.network, front.edgeId, front.direction, ['stop']);
  const halt = marker && arrivalMarker(s.network, marker, consistLength(s, c));
  return halt && Math.abs(halt.position.distance - front.distance) < 1
    ? halt
    : null;
}

function entryStop(s: GameState, c: Consist) {
  const station = stationOf(s.network);
  if (c.train?.category === 'Dg') {
    for (const id of receivingYard(s).preferred) {
      const stop = stationArrival(s, c, station, [id]);
      if (stop) return stop;
    }
    return;
  }
  const loan = c.vehicleIds.some((id) => s.vehicles[id].loan);
  return (
    stationArrival(s, c, station) ??
    (loan ? stationArrival(s, c, station, station.trackIds) : undefined)
  );
}

export function enterAutomatically(
  s: GameState,
  trip: TransferTrip,
  c: Consist,
) {
  if (c.journey) return true;
  const stop = trip.link
    ? linkedHalt(s, c, trip.link.arrivals)
    : entryStop(s, c)?.position;
  if (!stop) return false;
  const { edgeId, distance } = stop;
  const error = trafficQuiet(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId,
    distance,
  });
  if (error) trafficWait(s, trip, trainLabel(trip.train), error);
  else trip.waitReason = '';
  return !error;
}
