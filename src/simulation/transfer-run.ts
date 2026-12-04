import type { Consist, GameState, TransferTrip } from '../shared/types';
import { deliverToNeighbour } from './economy-wagons';
import { updateTransports } from './economy-transport';
import { emit } from './engine-events';
import { lineState } from './line-blocks';
import { stationById } from './neighbour-stock';
import { atExit, portalById } from './portals';
import { recordDeparture } from './timetable';
import { archiveTraffic } from './traffic';
import { trainLabel } from './train-numbers';
import { locate } from './track';

function forwarded(neighbourId: string, to: string) {
  return (
    to === neighbourId || (neighbourId === 'lindenau' && to === 'westhafen')
  );
}

function deliverLoads(s: GameState, trip: TransferTrip, c: Consist) {
  for (const o of s.orders.filter(
    (o) =>
      c.vehicleIds.includes(o.vehicleId) &&
      o.phase === 'ready' &&
      o.operation === 'load' &&
      forwarded(trip.neighbourId, o.to),
  ))
    deliverToNeighbour(s, o);
  updateTransports(s);
}

function tryDepart(s: GameState, trip: TransferTrip, c: Consist) {
  if (c.journey || c.target !== null || c.speed !== 0) return;
  const portal = portalById(s.network, trip.portalId);
  if (!atExit(s.network, portal, locate(s.network, c.path, c.head))) return;
  if (!archiveTraffic(s, c, trip.portalId)) return;
  recordDeparture(s, 'freight', c);
  trip.phase = 'departed';
  trip.departedAt = s.time;
  emit(s, `${trainLabel(trip.train)} hat Falkenried verlassen.`);
}

function tryArrive(s: GameState, trip: TransferTrip, c: Consist) {
  const line = lineState(s, portalById(s.network, trip.portalId).lineId);
  if (line.returning?.consistId === c.id) return;
  deliverLoads(s, trip, c);
  const name = stationById(s.network, trip.neighbourId)!.name;
  c.status = `Abgestellt · ${name}`;
  trip.phase = 'arrived';
  trip.arrivedAt = s.time;
  emit(s, `${trainLabel(trip.train)} in ${name} angekommen.`, 'success');
}

export function tickTransfers(s: GameState) {
  for (const trip of s.transfers.trips) {
    const c = s.consists.find((x) => x.id === trip.consistId);
    if (!c) continue;
    if (trip.phase === 'ordered') tryDepart(s, trip, c);
    else if (trip.phase === 'departed') tryArrive(s, trip, c);
  }
}
