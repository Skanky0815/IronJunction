import { localName } from '../../simulation/level-services';
import type { GameState, TransferTrip } from '../../shared/types';
import { stationById } from '../../simulation/neighbour-stock';
import { trainLabel } from '../../simulation/train-numbers';

export function tripText(state: GameState, trip: TransferTrip) {
  const name = stationById(state.network, trip.neighbourId)?.name ?? '';
  const label = trainLabel(trip.train);
  if (trip.phase === 'ordered')
    return `${label} nach ${name} angemeldet · ${trip.waitReason || 'Zugfahrt bis zum Streckenende'}`;
  if (trip.phase === 'departed')
    return trip.waitReason
      ? `${label} wartet · ${trip.waitReason}`
      : `${label} unterwegs nach ${name}`;
  if (trip.phase === 'arrived') return `${label} in ${name} angekommen`;
  if (trip.phase === 'returning')
    return `${label} kommt aus ${name}${trip.waitReason ? ` · ${trip.waitReason}` : ''}`;
  return `${label} fährt in ${localName(state)} ein`;
}
