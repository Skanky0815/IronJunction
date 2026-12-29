import { pruneEmptyConsists } from './track';
import { requireNeighbourPortal } from './neighbour-connection';
import { deliveryRoute, deliveryReason } from './delivery-route';
import type { GameState, Purchase } from '../shared/types';
import { EPSILON } from './economy-state';
import { stationById, vehiclesAt } from './neighbour-stock';
import { offstageAt } from './portals';
import { pendingPurchases, purchasedVehicle } from './procurement';

function stationOf(s: GameState, id: string) {
  const station = stationById(s.network, id);
  if (!station) throw Error('Unbekannter Abholbahnhof.');
  return station;
}

function waiting(s: GameState, p: Purchase) {
  return (
    !!p.pickup &&
    vehiclesAt(s, p.pickup).some((v) => v.id === p.id) &&
    s.vehicles[p.id].load <= EPSILON &&
    !s.orders.some((o) => o.vehicleId === p.id)
  );
}

function pickupReason(s: GameState, p: Purchase, pickup: boolean) {
  const route = deliveryRoute(s);
  if (!route) return deliveryReason(s);
  if (!route.pickup) return 'Lieferung mit dem Dg aus ' + route.name + '.';
  if (p.visit !== null) return 'Das Fahrzeug ist bereits angeliefert.';
  if (pickup && p.pickup) return 'Das Fahrzeug steht schon beim Nachbarn.';
  if (!pickup && !waiting(s, p))
    return 'Das Fahrzeug ist schon unterwegs oder beladen.';
  return null;
}

const parkedStatus = (name: string) => `Abholbereit · ${name}`;

function park(s: GameState, p: Purchase, station: string) {
  const v = purchasedVehicle(p);
  const portal = requireNeighbourPortal(s.network, station, 'inbound');
  s.vehicles[v.id] = v;
  s.consists.push({
    id: `c${s.nextId++}`,
    vehicleIds: [v.id],
    ...offstageAt(portal),
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    movementMode: 'shunt',
    status: parkedStatus(stationOf(s, station).name),
  });
  p.pickup = station;
}

function unpark(s: GameState, p: Purchase) {
  for (const c of s.consists)
    c.vehicleIds = c.vehicleIds.filter((id) => id !== p.id);
  pruneEmptyConsists(s);
  delete s.vehicles[p.id];
  p.pickup = null;
}

export function setPurchasePickup(
  s: GameState,
  purchaseId: string,
  pickup: boolean,
) {
  const p = s.purchases.find((x) => x.id === purchaseId);
  if (!p) throw Error('Unbekannter Kauf.');
  const reason = pickupReason(s, p, pickup);
  if (reason) throw Error(reason);
  if (pickup) park(s, p, deliveryRoute(s)!.pickup!);
  else unpark(s, p);
}

export function takePurchases(
  s: GameState,
  neighbourId: string,
  ids: readonly string[],
) {
  if (deliveryRoute(s)?.pickup !== neighbourId) return;
  for (const p of pendingPurchases(s))
    if (ids.includes(p.id)) park(s, p, neighbourId);
}

export function withPurchases(
  s: GameState,
  neighbourId: string,
  ids = pendingPurchases(s).map((p) => p.id),
): GameState {
  if (!pendingPurchases(s).some((p) => ids.includes(p.id))) return s;
  const view = {
    ...s,
    vehicles: { ...s.vehicles },
    consists: [...s.consists],
    purchases: s.purchases.map((p) => ({ ...p })),
  };
  takePurchases(view, neighbourId, ids);
  return view;
}

export function releasePurchases(s: GameState) {
  for (const p of s.purchases) {
    const c = p.pickup && s.consists.find((c) => c.vehicleIds.includes(p.id));
    if (
      c &&
      c.status === parkedStatus(stationOf(s, p.pickup!).name) &&
      waiting(s, p)
    )
      unpark(s, p);
  }
}

export function boughtAt(s: GameState, neighbourId: string, id: string) {
  return s.purchases.some(
    (p) => p.id === id && p.pickup === neighbourId && waiting(s, p),
  );
}

export function purchaseStatus(s: GameState, p: Purchase) {
  const route = deliveryRoute(s);
  if (!route) return null;
  if (route.run) {
    const run = route.run;
    if (p.visit === null)
      return 'Wartet auf den Dg aus ' + route.name + ' · ' + route.track;
    const train = s.consists.find((c) => c.id === run.consistId);
    return train?.vehicleIds.includes(p.id)
      ? `Unterwegs mit Dg ${run.number} · ${route.track}`
      : null;
  }
  if (p.visit !== null) return null;
  if (!p.pickup) return `Steht in ${route.name}`;
  const name = stationOf(s, p.pickup).name;
  if (vehiclesAt(s, p.pickup).some((v) => v.id === p.id))
    return `Steht in ${name}`;
  const c = s.consists.find((x) => x.vehicleIds.includes(p.id));
  return c?.offstage ? `Unterwegs aus ${name}` : null;
}
