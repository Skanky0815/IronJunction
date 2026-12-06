import { passengerShare } from './seat-passengers';
import type { GameState, PassengerTraffic } from '../shared/types';
import { PASSENGER_DWELL } from '../simulation/passenger';
export function stationPopulation(s: GameState) {
  const services = [s.passenger, s.counterPassenger].filter(
    (p): p is PassengerTraffic => !!p,
  );
  const count = services.length
    ? Math.min(
        24,
        services.reduce((n, p) => n + waitingCount(p), 0),
      )
    : 8;
  const seed = `${s.seed}/${services.map((p) => p.visit).join('/')}`;
  return { count, seed, key: `${seed}/${count}` };
}
function waitingCount(p: PassengerTraffic) {
  if (!p.enabled && p.phase === 'scheduled') return 0;
  if (p.phase === 'scheduled') return 8;
  if (p.phase === 'departing') return 2;
  if (p.phase === 'boarding')
    return Math.max(
      0,
      Math.min(16, Math.ceil((p.dwellRemaining / PASSENGER_DWELL) * 4) * 4),
    );
  return 16;
}
export const coachPassengerCount = passengerShare(8);
