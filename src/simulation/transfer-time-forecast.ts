import type { GameState, TransferTrip } from '../shared/types';
import { lineTrainEta } from './virtual-line';
import { lineOfPortal } from './virtual-line-dispatch';
import { YARD_MOVE_TIME } from './neighbour-yard-work';
import { wagonsForNeed } from './transfer-wagon-need';
import { outboundRun } from './line-run';
import { atExit, portalById } from './portals';
import { locate } from './track';
import { dayOf } from './service-day';
import { SHUNTING_LIMIT } from './motion';

export function forecastOutwardDeparture(s: GameState, trip: TransferTrip) {
  if (trip.phase !== 'ordered' || !trip.draft) return null;
  const line = lineOfPortal(s, trip.portalId);
  const c = s.consists.find((other) => other.id === trip.consistId);
  if (
    !line.accepted.includes(trip.consistId) ||
    line.direction !== 'outbound' ||
    !c ||
    c.signalWait ||
    c.target === null ||
    !atExit(
      s.network,
      portalById(s.network, trip.portalId),
      locate(s.network, c.path, c.target),
    )
  )
    return null;
  const blockedUntil = Math.max(
    s.time,
    ...line.trains
      .filter((t) => t.direction === 'inbound')
      .map((t) => lineTrainEta(s, line.id, t)),
  );
  return Math.max(
    blockedUntil,
    s.time + Math.max(0, c.target - c.head) / SHUNTING_LIMIT,
  );
}

export function returnYardTime(trip: TransferTrip) {
  const setOut = trip.note?.filter((w) => w.setOut).length ?? 0;
  return YARD_MOVE_TIME + 15 * (setOut + (trip.draft?.need?.count ?? 0));
}

function forecastWhileTravelling(s: GameState, trip: TransferTrip) {
  const line = lineOfPortal(s, trip.portalId);
  const train = line.trains.find((t) => t.consistId === trip.consistId);
  if (train) return lineTrainEta(s, line.id, train);
  if (trip.phase === 'departed') return s.time;
  const c = s.consists.find((other) => other.id === trip.consistId);
  const departure = forecastOutwardDeparture(s, trip);
  return c && departure !== null
    ? departure + outboundRun(s, c, trip.portalId).seconds
    : null;
}

function forecastInYard(s: GameState, trip: TransferTrip) {
  const need = trip.draft?.need;
  if (need && wagonsForNeed(s, trip, need).length < need.count) return null;
  return Math.max(s.time, (trip.arrivedAt ?? s.time) + returnYardTime(trip));
}

export function forecastReturnDeparture(s: GameState, trip: TransferTrip) {
  if (
    trip.draft?.returnDeparture == null ||
    dayOf(trip.draft.returnDeparture) !== dayOf(s.time) ||
    trip.returnDeparted ||
    trip.phase === 'entering'
  )
    return null;
  if (trip.phase === 'arrived') return forecastInYard(s, trip);
  if (trip.phase === 'returning') {
    const line = lineOfPortal(s, trip.portalId);
    if (
      s.interlockingMode === 'manual' &&
      (line.direction === 'outbound' ||
        !line.offers.some((o) => o.consistId === trip.consistId && o.granted))
    )
      return null;
    const ahead = line.trains.filter((t) => t.direction === 'outbound');
    return Math.max(s.time, ...ahead.map((t) => lineTrainEta(s, line.id, t)));
  }
  const arrival = forecastWhileTravelling(s, trip);
  return arrival === null ? null : arrival + returnYardTime(trip);
}
