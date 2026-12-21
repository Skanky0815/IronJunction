import type {
  GameState,
  TransferTrip,
  Vehicle,
  WagonNeed,
} from '../shared/types';
import { activeIndustries, type IndustryConfig } from './industries';
import { EPSILON, routeAllowed } from './economy-state';
import { finishedWagon } from './finished-vehicles';
import { cargoSpec, wagonClass, wagonClasses } from './wagon-classes';
import { consistsAt } from './neighbour-stock';

export function validWagonNeed(
  s: GameState,
  neighbourId: string,
  need: WagonNeed,
) {
  const sites = activeIndustries(s);
  const wagon = wagonClasses.find((c) => c.key === need?.classKey);
  const origin = sites.find((i) => i.id === neighbourId && i.external);
  const destination = sites.find(
    (i) => i.id === need?.destination && !i.external,
  );
  return (
    !!origin &&
    !!wagon &&
    finishedWagon(wagon) &&
    !!wagon.goods &&
    Number.isInteger(need.count) &&
    need.count >= 1 &&
    need.count <= 16 &&
    typeof need.loaded === 'boolean' &&
    (need.commodity === null || !!cargoSpec(wagon.model, need.commodity)) &&
    (need.loaded
      ? !!destination && serves(s, origin, destination, need)
      : need.destination === null)
  );
}

function serves(
  s: GameState,
  origin: IndustryConfig,
  destination: IndustryConfig,
  need: WagonNeed,
) {
  return (
    routeAllowed(origin.id, destination.id, s) &&
    origin.stores.some(
      (s) => s.role === 'output' && s.commodity === need.commodity,
    ) &&
    destination.stores.some(
      (s) => s.role === 'input' && s.commodity === need.commodity,
    )
  );
}
function matchesNeed(s: GameState, wagon: Vehicle, need: WagonNeed) {
  if (wagonClass(wagon.model)?.key !== need.classKey) return false;
  const order = s.orders.find((o) => o.vehicleId === wagon.id);
  if (!need.loaded) return wagon.load <= EPSILON && !order;
  return (
    wagon.load > EPSILON &&
    order?.commodity === need.commodity &&
    order?.to === need.destination &&
    order?.phase !== 'collected'
  );
}

export function satisfiesWagonNeed(
  s: GameState,
  ids: string[],
  need: WagonNeed,
) {
  return (
    ids.filter((id) => matchesNeed(s, s.vehicles[id], need)).length >=
    need.count
  );
}

export function wagonsForNeed(
  s: GameState,
  trip: TransferTrip,
  need: WagonNeed,
) {
  return availableWagonsForNeed(s, trip.neighbourId, need, trip);
}

function unboundConsists(
  s: GameState,
  neighbourId: string,
  current?: TransferTrip,
) {
  const bound = new Set(
    s.transfers.trips
      .filter((t) => t !== current && t.phase === 'arrived')
      .map((t) => t.consistId),
  );
  return consistsAt(s, neighbourId).filter((c) => !bound.has(c.id));
}

export function allowedStock(s: GameState, neighbourId: string, id: string) {
  return unboundConsists(s, neighbourId).some((c) => c.vehicleIds.includes(id));
}

export function availableWagonsForNeed(
  s: GameState,
  neighbourId: string,
  need: WagonNeed,
  current?: TransferTrip,
  candidates?: readonly string[],
) {
  return unboundConsists(s, neighbourId, current)
    .flatMap((c) => c.vehicleIds)
    .filter(
      (id) =>
        !s.transfers.parkedWagons.some((w) => w.vehicleId === id && w.move),
    )
    .filter((id) => !candidates || candidates.includes(id))
    .filter((id) => matchesNeed(s, s.vehicles[id], need))
    .slice(0, need.count);
}
