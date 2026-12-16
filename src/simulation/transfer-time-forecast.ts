import type { GameState, TransferTrip } from '../shared/types';
import { lineTrainEta } from './virtual-line';
import { lineOfPortal } from './virtual-line-dispatch';

export function forecastReturnDeparture(s: GameState, trip: TransferTrip) {
  const planned = trip.draft?.returnDeparture;
  if (planned == null || trip.returnDeparted || trip.phase === 'entering')
    return null;
  if (trip.phase === 'departed') {
    const line = lineOfPortal(s, trip.portalId);
    const train = line.trains.find((t) => t.consistId === trip.consistId);
    return Math.max(planned, train ? lineTrainEta(s, line.id, train) : s.time);
  }
  if (trip.phase !== 'returning') return null;
  const line = lineOfPortal(s, trip.portalId);
  const ahead = line.trains.filter((t) => t.direction === 'outbound');
  return Math.max(s.time, ...ahead.map((t) => lineTrainEta(s, line.id, t)));
}
