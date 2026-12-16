import type { GameState, TransferTrip } from '../../shared/types';
import { forecastReturnDeparture } from '../../simulation/transfer-time-forecast';
import { clock } from '../../simulation/special-trains';

export function ReturnSchedule({
  state,
  trip,
}: {
  state: GameState;
  trip: TransferTrip;
}) {
  const planned = trip.draft?.returnDeparture;
  if (planned == null || trip.returnDeparted || trip.phase === 'entering')
    return null;
  const expected = forecastReturnDeparture(state, trip);
  return (
    <p>
      Sollabfahrt zurück {clock(planned)} · Voraussichtliche Abfahrt{' '}
      {expected === null ? 'offen' : clock(expected)}
    </p>
  );
}
