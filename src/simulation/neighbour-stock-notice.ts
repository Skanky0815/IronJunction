import type { GameState } from '../shared/types';
import { readyStock } from './ready-stock';
import { deliveryRoute } from './delivery-route';
import { pendingPurchases, purchasedVehicle } from './procurement';
import { neighbourYard } from './neighbour-yard-layout';
import { parkedLength } from './neighbour-yard-work';
import { stationById } from './neighbour-stock';
import { radio, stationCall, voiced } from './radio';

export const WORTHWHILE_WAGONS = 5;
export const CROWDED_SHARE = 0.75;

function boughtWagons(s: GameState, neighbourId: string) {
  if (deliveryRoute(s)?.pickup !== neighbourId) return 0;
  return pendingPurchases(s).filter(
    (p) => purchasedVehicle(p).kind !== 'locomotive',
  ).length;
}

function waitingWagons(s: GameState, neighbourId: string) {
  const loaded = readyStock(s, neighbourId).filter((w) => w.destination);
  return loaded.length + boughtWagons(s, neighbourId);
}

export function watchPurchases(s: GameState, change: () => void) {
  const neighbourId = deliveryRoute(s)?.pickup;
  if (neighbourId) watchNeighbourStock(s, neighbourId, change);
  else change();
}

function crowdedTracks(s: GameState, neighbourId: string) {
  return neighbourYard(neighbourId)
    .filter(
      (g) => parkedLength(s, neighbourId, g.id) >= g.length * CROWDED_SHARE,
    )
    .map((g) => g.id);
}

function announce(
  s: GameState,
  neighbourId: string,
  id: 'stock-worthwhile' | 'yard-crowded',
  vars: Record<string, string>,
  message: string,
) {
  const neighbour = stationById(s.network, neighbourId)!.name;
  const call = voiced(stationCall(s, neighbourId), id, { ...vars, neighbour });
  radio(s, call, `${neighbour}: ${message}`);
}

export function watchNeighbourStock(
  s: GameState,
  neighbourId: string,
  change: () => void,
) {
  const waiting = waitingWagons(s, neighbourId);
  const crowded = crowdedTracks(s, neighbourId);
  change();
  const count = waitingWagons(s, neighbourId);
  if (waiting < WORTHWHILE_WAGONS && count >= WORTHWHILE_WAGONS)
    announce(
      s,
      neighbourId,
      'stock-worthwhile',
      { count: String(count) },
      `${count} beladene oder gekaufte Wagen warten. Eine Übergabe lohnt sich.`,
    );
  const track = crowdedTracks(s, neighbourId).find(
    (id) => !crowded.includes(id),
  );
  if (track)
    announce(
      s,
      neighbourId,
      'yard-crowded',
      { track },
      `Auf Gleis ${track} wird der Platz knapp. Bitte Wagen abholen.`,
    );
}
