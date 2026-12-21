import { passengerShare } from './seat-passengers';
import type { GameState } from '../shared/types';
import { operatingRuns, type OperatingRun } from '../simulation/operating-runs';
import { passengerCall, stopClock } from '../simulation/passenger-exchange';

export function stationPopulation(s: GameState) {
  const services = operatingRuns(s).filter((trip) => passengerCall(s, trip));
  const counts = services.map((trip) => waitingCount(s, trip));
  const active = counts.filter((n) => n !== undefined);
  const count = active.length
    ? Math.min(
        24,
        active.reduce((a, b) => a + b, 0),
      )
    : 8;
  const seed = `${s.seed}/${services.map((p) => p.visit).join('/')}`;
  return { count, seed, key: `${seed}/${count}` };
}
function waitingCount(s: GameState, trip: OperatingRun) {
  if (trip.phase === 'scheduled')
    return trip.kind === 'dispatch' && !trip.run.enabled ? 0 : undefined;
  if (trip.phase === 'outbound' || trip.phase === 'complete') return 0;
  if (trip.phase === 'departing') return 2;
  if (trip.phase !== 'boarding') return 16;
  const { remaining, total } = stopClock(s, trip);
  return total > 0 ? Math.min(16, Math.ceil((remaining / total) * 4) * 4) : 0;
}
export const coachPassengerCount = passengerShare(8);
