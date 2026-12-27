import { pruneEmptyConsists } from './track';
import { requireNeighbourPortal } from './neighbour-connection';
import { deliveryRoute, deliveryReason } from './delivery-route';
import type { GameState, Purchase } from '../shared/types';
import { emit } from './engine-events';
import { EPSILON } from './economy-state';
import { stationById, vehiclesAt } from './neighbour-stock';
import { offstageAt } from './portals';
import { purchasedVehicle } from './procurement';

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

export function pickupReason(s: GameState, p: Purchase, pickup: boolean) {
  const route = deliveryRoute(s);
  if (!route) return deliveryReason(s);
  if (!route.pickup) return 'Lieferung mit dem Dg aus ' + route.name + '.';
  if (p.visit !== null) return 'Das Fahrzeug ist bereits angeliefert.';
  if (pickup && p.pickup) return 'Das Fahrzeug wartet schon auf Abholung.';
  if (!pickup && !p.pickup)
    return 'Das Fahrzeug kommt schon mit der Lieferung.';
  if (!pickup && !waiting(s, p))
    return 'Das Fahrzeug ist schon unterwegs oder beladen.';
  return null;
}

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
    status: `Abholbereit · ${stationOf(s, station).name}`,
  });
  p.pickup = station;
  emit(
    s,
    `${v.number} steht in ${stationOf(s, station).name} zur Abholung bereit.`,
  );
}

function unpark(s: GameState, p: Purchase) {
  for (const c of s.consists)
    c.vehicleIds = c.vehicleIds.filter((id) => id !== p.id);
  pruneEmptyConsists(s);
  const number = s.vehicles[p.id].number;
  delete s.vehicles[p.id];
  p.pickup = null;
  emit(
    s,
    `${number} kommt wieder mit der nächsten Übergabe aus ${deliveryRoute(s)!.name}.`,
  );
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
  if (!p.pickup) return 'Anlieferung mit der nächsten Übergabe';
  const name = stationOf(s, p.pickup).name;
  if (vehiclesAt(s, p.pickup).some((v) => v.id === p.id))
    return `Abholbereit in ${name}`;
  const c = s.consists.find((x) => x.vehicleIds.includes(p.id));
  return c?.offstage ? `Unterwegs aus ${name}` : null;
}
