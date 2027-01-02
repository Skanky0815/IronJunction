import { isDistributor } from '../levels/regions';
import { nextStop } from './collection-plan';
import { forwarded } from './level-freight';
import type { Consist, GameState, TransferTrip } from '../shared/types';
import { stationById } from './neighbour-stock';
import { EPSILON } from './economy-state';
import { exitOrder } from './transfer-pushed';
import { wagonOrder } from './wagon-work';
import { wagonClass } from './wagon-classes';

export function wagonLockedForTransfer(s: GameState, id: string) {
  if (s.transfers.lineEngines?.jobs.some((job) => job.wagonIds.includes(id)))
    return true;
  return s.transfers.trips.some(
    (t) =>
      ((t.phase === 'ordered' && t.offered) || t.train.category === 'Dg') &&
      (t.note?.some((w) => w.vehicleId === id) ||
        s.consists.some(
          (c) => c.id === t.consistId && c.vehicleIds.includes(id),
        )),
  );
}

export function canSetWagonDestination(s: GameState, id: string) {
  const wagon = s.vehicles[id];
  return (
    wagon?.kind === 'wagon' &&
    !!wagonClass(wagon.model)?.goods &&
    wagon.load <= EPSILON &&
    !wagon.orderId &&
    s.consists.some((c) => !c.offstage && c.vehicleIds.includes(id)) &&
    !wagonLockedForTransfer(s, id)
  );
}

export function setTransferWagonDestination(
  s: GameState,
  wagonIds: string[],
  neighbourId: string | null,
) {
  if (
    !wagonIds.length ||
    !wagonIds.every((id) => canSetWagonDestination(s, id)) ||
    (neighbourId !== null && !stationById(s.network, neighbourId))
  )
    throw Error(
      'Ein Ziel lässt sich freien Leerwagen am eigenen Bahnhof zuweisen.',
    );
  for (const id of wagonIds) {
    if (neighbourId === null) delete s.transfers.wagonDestinations[id];
    else s.transfers.wagonDestinations[id] = neighbourId;
  }
}

export function wagonNote(s: GameState, c: Consist, neighbourId: string) {
  const ids = exitOrder(s, c, neighbourId) ?? c.vehicleIds;
  return ids
    .filter((id) => s.vehicles[id].kind === 'wagon')
    .map((id) => {
      const order = wagonOrder(s, id);
      const through = s.region?.dispatch?.visit?.through.includes(id);
      const destination =
        order?.to ??
        (through ? nextStop(s) : s.transfers.wagonDestinations[id]) ??
        null;
      const setOut =
        destination === neighbourId ||
        (!isDistributor(s) &&
          order?.operation === 'load' &&
          forwarded(s, neighbourId, destination));
      return { vehicleId: id, orderId: order?.id ?? null, destination, setOut };
    });
}

export function matchesWagonNote(s: GameState, trip: TransferTrip, c: Consist) {
  if (!trip.note) return true;
  const note = wagonNote(s, c, trip.neighbourId);
  return (
    note.length === trip.note.length &&
    trip.note.every((w, index) => {
      const current = note[index];
      return (
        current.vehicleId === w.vehicleId &&
        current.orderId === w.orderId &&
        current.destination === w.destination &&
        current.setOut === w.setOut
      );
    })
  );
}
