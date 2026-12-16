import type { GameState, TransferTrip } from '../../shared/types';
import {
  forecastOutwardDeparture,
  forecastReturnDeparture,
} from '../../simulation/transfer-time-forecast';
import { clock } from '../../simulation/special-trains';

export function OutwardSchedule({
  state,
  trip,
}: {
  state: GameState;
  trip: TransferTrip;
}) {
  if (trip.phase !== 'ordered' || !trip.draft) return null;
  return (
    <ScheduledDeparture
      direction="hin"
      planned={trip.draft.departure}
      expected={forecastOutwardDeparture(state, trip)}
    />
  );
}

function ScheduledDeparture({
  direction,
  planned,
  expected,
}: {
  direction: string;
  planned: number;
  expected: number | null;
}) {
  return (
    <p>
      Sollabfahrt {direction} {clock(planned)} · Voraussichtliche Abfahrt{' '}
      {expected === null ? 'offen' : clock(expected)}
    </p>
  );
}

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
    <ScheduledDeparture
      direction="zurück"
      planned={planned}
      expected={expected}
    />
  );
}
