import type {
  GameState,
  NeighbourWagonPlacement,
  NeighbourWagonRequest,
  WagonNeed,
} from '../shared/types';
import { neighbourYard, type YardTrack } from './neighbour-yard-layout';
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
    !industry(order.to, s).external &&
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
    const track = need && departureTrack(s, neighbourId, [w.vehicleId]);
    if (need && track)
      return {
        request: { id: '', neighbourId, need },
        ids: [w.vehicleId],
        track,
      };
  }
  return null;
}

export function departureTrack(
  s: GameState,
  neighbourId: Station,
  ids: string[],
) {
  const positions = s.transfers.parkedWagons.filter(
    (w) =>
      w.neighbourId === neighbourId && !w.move && ids.includes(w.vehicleId),
  );
  if (positions.length !== ids.length) return undefined;
  return neighbourYard(neighbourId)
    .filter(
      (g) =>
        g.roles.includes('receive') &&
        availableForStock(s, neighbourId, g, positions),
    )
    .slice(legacyOccupancy(s, neighbourId))
    .find((g) =>
      positions.every((w) => yardRouteFree(s, neighbourId, w.track, g.id)),
    )?.id;
}

function availableForStock(
  s: GameState,
  neighbourId: Station,
  track: YardTrack,
  positions: NeighbourWagonPlacement[],
) {
  const departing = positions
    .filter((w) => w.track === track.id)
    .reduce((n, w) => n + s.vehicles[w.vehicleId].length, 0);
  return (
    remainingYardLength(s, { neighbourId }, track.id) + departing >=
    track.length
  );
}
