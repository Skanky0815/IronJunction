import { wagonBinding } from './level-shunting';
import type { CargoOrder, Consist, GameState } from '../shared/types';
import { trafficQuiet } from './traffic';
import { reportSetDown } from './set-down-radio';
import { occupancy, consistLength } from './track';
import {
  deliveryWait,
  departureReady,
  deliverToNeighbour,
  syncCargoVehicle,
} from './economy-wagons';

export function setDown(
  s: GameState,
  c: Consist,
  ids: string[],
  kind: 'wagons' | 'express' = 'wagons',
) {
  const after = c.vehicleIds.length - ids.length;
  if (
    !ids.length ||
    after < 1 ||
    ids.some((id, i) => c.vehicleIds[after + i] !== id)
  )
    return 'Wagengruppe fehlt am Zugschluss.';
  const error = trafficQuiet(s, { type: 'split', consistId: c.id, after });
  if (error) return error;
  reportSetDown(s, c, ids, kind);
  return null;
}
export function groupBlocked(s: GameState, c: Consist) {
  return !!(
    c.offstage ||
    c.speed ||
    c.target !== null ||
    c.journey ||
    c.uncoupling ||
    c.quarry ||
    s.reservations.some((r) => r.consistId === c.id)
  );
}
export function groupPosition(
  s: GameState,
  c: Consist,
  tracks: string[],
  margin: number,
  extra = 0,
) {
  const parts = occupancy(s);
  const own = parts.filter((p) => p.consistId === c.id);
  const edge = own[0]?.edgeId;
  if (!edge || !tracks.includes(edge)) return 'outside';
  const end = s.network.edges[edge].geometry.length - margin - extra;
  if (own.some((p) => p.edgeId !== edge || p.low < margin || p.high > end))
    return 'outside';
  const length = own.reduce((n, p) => n + p.high - p.low, 0);
  if (Math.abs(length - consistLength(s, c)) > 0.01) return 'outside';
  if (parts.some((p) => p.edgeId === edge && p.consistId !== c.id))
    return 'occupied';
  return null;
}
export function handOverLoads(
  s: GameState,
  station: string,
  orders: CargoOrder[],
) {
  const wait = deliveryWait(s, station, orders);
  if (wait) return wait;
  if (orders.some((o) => o.phase !== 'ready' || !s.vehicles[o.vehicleId]))
    return 'Wagengruppe noch nicht abholbereit.';
  for (const o of orders) deliverToNeighbour(s, o);
  return null;
}

export function clearDeliveredOrder(s: GameState, order: CargoOrder) {
  s.orders = s.orders.filter((o) => o !== order);
  syncCargoVehicle(s.vehicles[order.vehicleId], null, s);
}

export function wagonReleaseReason(s: GameState, ids: string[]) {
  for (const id of ids) {
    const reason = wagonBinding(s, id);
    if (reason) return reason;
    if (!departureReady(s, id))
      return 'Wagenaufträge zuerst abschließen. Nur abholbereite oder leere Wagen mitnehmen.';
  }
  return null;
}
