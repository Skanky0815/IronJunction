import type { GameState } from '../shared/types';
import { trainLabel } from './train-numbers';

function rescueTrip(s: GameState) {
  return s.transfers.trips.find(
    (t) =>
      t.phase === 'returning' &&
      s.vehicles[t.locomotiveId]?.loan &&
      s.time >= (t.readyAt ?? 0),
  );
}

export function isRescue(s: GameState, consistId: string) {
  return rescueTrip(s)?.consistId === consistId;
}

function granted(s: GameState, consistId: string) {
  return (
    s.interlockingMode !== 'manual' ||
    s.lineBlocks.some((line) =>
      line.offers.some((o) => o.consistId === consistId && o.granted),
    )
  );
}

export function rescueAhead(s: GameState, consistId: string, portal: string) {
  const trip = rescueTrip(s);
  if (!trip || trip.consistId === consistId || trip.portalId !== portal)
    return null;
  const underway = s.lineBlocks.some((line) =>
    line.trains.some((t) => t.consistId === trip.consistId),
  );
  if (underway || !granted(s, trip.consistId)) return null;
  return `Abschlepplok ${trainLabel(trip.train)} hat Vorrang.`;
}

export function rescueAtEntry(s: GameState, portal: string) {
  const trip = rescueTrip(s);
  return trip && trip.portalId !== portal ? trip : null;
}
