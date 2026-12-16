import type {
  GameState,
  NeighbourWagonPlacement,
  NeighbourWagonRequest,
  WagonNeed,
} from '../shared/types';
import { neighbourYard } from './neighbour-yard-layout';
import { legacyOccupancy } from './neighbour-yard';
import { remainingYardLength } from './neighbour-yard-work';
import { allowedStock } from './transfer-wagon-need';
import { EPSILON } from './economy-state';
import { industry } from './industries';
import { yardRouteFree } from './neighbour-yard-routes';
import { wagonClass } from './wagon-classes';

type Station = NeighbourWagonRequest['neighbourId'];

function spaceNeeded(s: GameState, w: NeighbourWagonPlacement) {
  const track = neighbourYard(w.neighbourId).find((g) => g.id === w.track);
  return (
    !!track &&
    track.roles.some((role) => role === 'park' || role === 'setOut') &&
    remainingYardLength(s, w, w.track) <= track.length * 0.15
  );
}

function needFor(s: GameState, w: NeighbourWagonPlacement): WagonNeed | null {
  const wagon = s.vehicles[w.vehicleId];
  const kind = wagonClass(wagon.model);
  if (!kind?.goods || w.move) return null;
  const order = s.orders.find((o) => o.vehicleId === w.vehicleId);
  if (
    order?.operation === 'unload' &&
    order.from === w.neighbourId &&
    order.phase === 'pending' &&
    !industry(order.to).external &&
    wagon.load > EPSILON
  ) {
    return {
      count: 1,
      classKey: kind.key,
      commodity: order.commodity,
      destination: order.to,
      loaded: true,
    };
  }
  if (order || wagon.load > EPSILON || !spaceNeeded(s, w)) return null;
  return {
    count: 1,
    classKey: kind.key,
    commodity: null,
    destination: null,
    loaded: false,
  };
}

export function stockDeparture(s: GameState, neighbourId: Station) {
  for (const w of s.transfers.parkedWagons) {
    if (
      w.neighbourId !== neighbourId ||
      !allowedStock(s, neighbourId, w.vehicleId)
    )
      continue;
    const need = needFor(s, w);
    const track = need && stockTrack(s, w);
    if (need && track)
      return {
        request: { id: '', neighbourId, need },
        ids: [w.vehicleId],
        track: track.id,
      };
  }
  return null;
}

function stockTrack(s: GameState, w: NeighbourWagonPlacement) {
  const sizeHere = s.vehicles[w.vehicleId].length;
  return neighbourYard(w.neighbourId)
    .filter(
      (g) =>
        g.roles.includes('receive') &&
        remainingYardLength(s, w, g.id) ===
          g.length - (g.id === w.track ? sizeHere : 0),
    )
    .slice(legacyOccupancy(s, w.neighbourId))
    .find((g) => yardRouteFree(s, w.neighbourId, w.track, g.id));
}
