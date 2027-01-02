import type { GameState, Vehicle, TransportOrder } from '../shared/types';
import { neighbourWait, industry } from './industries';
import { stock, EPSILON } from './economy-state';
import { loadNeighbourOrder, wagonAmount } from './economy-wagons';
import { stockAt } from './transfer-wagon-need';
import { heldEmpties } from './transfer-stock-loading';
import { collectStock } from './freight-request-fleet';
import { COUPLER_GAP } from './track';
import { unassigned } from './economy-assign';

export type CollectionCar = { vehicle: Vehicle; order?: TransportOrder };

function availableCars(s: GameState, peer: string) {
  const held = heldEmpties(s, peer);
  for (const w of s.transfers.parkedWagons) if (w.move) held.add(w.vehicleId);
  return stockAt(s, peer)
    .filter((id) => !held.has(id) && !s.transfers.wagonDestinations[id])
    .map((id) => s.vehicles[id])
    .filter((v) => v.kind === 'wagon');
}

function ready(s: GameState, v: Vehicle, peer: string) {
  return (
    v.load > EPSILON &&
    s.orders.some(
      (o) =>
        o.vehicleId === v.id &&
        o.from === peer &&
        o.operation === 'unload' &&
        o.phase === 'pending',
    )
  );
}

export function collectionStock(
  s: GameState,
  peer: string,
  room: number,
  slots: number,
) {
  if (slots <= 0 || neighbourWait(peer, s.time, s)) return [];
  const cars = availableCars(s, peer);
  const plans: CollectionCar[] = [];
  const space = (v: Vehicle) =>
    plans.length < slots && v.length + COUPLER_GAP <= room;
  for (const v of cars)
    if (ready(s, v, peer) && space(v)) {
      plans.push({ vehicle: v });
      room -= v.length + COUPLER_GAP;
    }
  offerLoads(s, peer, cars, plans, space, (v) => {
    room -= v.length + COUPLER_GAP;
  });
  return plans;
}

export function collectOrders(
  s: GameState,
  peer: string,
  plans: CollectionCar[],
) {
  const ids = plans.map((p) => p.vehicle.id);
  if (!ids.length) return ids;
  const available = new Set(availableCars(s, peer).map((v) => v.id));
  if (new Set(ids).size !== ids.length || ids.some((id) => !available.has(id)))
    throw Error('Wagen für die Abholung nicht mehr verfügbar.');
  for (const { vehicle, order } of plans)
    if (order)
      loadNeighbourOrder(s, s.vehicles[vehicle.id], order, vehicle.load);
  collectStock(s, ids);
  return ids;
}

function offerLoads(
  s: GameState,
  peer: string,
  cars: Vehicle[],
  plans: CollectionCar[],
  space: (v: Vehicle) => boolean,
  occupy: (v: Vehicle) => void,
) {
  const left = new Map<string, number>();
  for (const t of s.economy.transports) {
    if (t.from !== peer || industry(t.to, s).external || !unassigned(t))
      continue;
    let supply = left.get(t.commodity) ?? stock(s, peer, t.commodity);
    let open = unassigned(t);
    for (const v of cars) {
      if (!space(v) || v.orderId || v.load) continue;
      if (plans.some((p) => p.vehicle.id === v.id)) continue;
      const load = Math.min(open, supply, wagonAmount(v, t));
      if (load <= EPSILON) continue;
      plans.push({ vehicle: { ...v, load, cargo: t.commodity }, order: t });
      supply -= load;
      open -= load;
      occupy(v);
    }
    left.set(t.commodity, supply);
  }
}
