import type { GameState } from '../shared/types';
import { stationById } from './neighbour-stock';
import { openTrip } from './transfer-depart';
import { provideAtNeighbour } from './transfer-run';

export function requestPickupWagons(s: GameState, locomotiveId: string) {
  const trip = openTrip(s, locomotiveId);
  if (trip?.phase !== 'arrived')
    throw Error('Die Lok muss im Nachbarbahnhof angekommen sein.');
  if (provideAtNeighbour(s, trip)) return;
  const name = stationById(s.network, trip.neighbourId)!.name;
  throw Error(`${name} hat keine weiteren Wagen für offene Transporte.`);
}
