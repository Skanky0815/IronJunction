import { sandCapacity, workshopPlaces } from '../simulation/level-depot';
import { deliveryRoute } from '../simulation/delivery-route';
import type { GameState, Purchase } from '../shared/types';
import { offerFor } from '../simulation/procurement';
import { ownVehicle } from '../simulation/prices';
import { stationById } from '../simulation/neighbour-stock';

function invalidPickup(s: GameState, p: Purchase) {
  return (
    p.pickup !== null &&
    (typeof p.pickup !== 'string' ||
      p.pickup !== deliveryRoute(s)?.pickup ||
      p.visit !== null ||
      !stationById(s.network, p.pickup))
  );
}

function invalidPurchase(s: GameState, p: Purchase, i: number) {
  const offer = offerFor(p.model);
  if (!p.administration || !offer?.suppliers.includes(p.administration))
    return true;
  const delivered = p.visit !== null;
  return (
    invalidPickup(s, p) ||
    p.serial !== i + 1 ||
    p.id !== `kauf-${p.serial}` ||
    p.time > s.time ||
    (delivered &&
      (!Number.isInteger(p.visit) ||
        p.visit! < 1 ||
        p.visit! > (deliveryRoute(s)?.visit ?? 0))) ||
    (delivered || p.pickup !== null) !== !!s.vehicles[p.id]
  );
}

function paid(s: GameState) {
  const price = s.purchases.reduce((n, p) => n + offerFor(p.model)!.price, 0);
  return Math.abs(s.ledger.totals.Beschaffung + price) < 0.01;
}

export function validatePurchases(s: GameState) {
  if (
    (s.purchases.length && !deliveryRoute(s)?.active) ||
    s.purchases.some((p, i) => invalidPurchase(s, p, i)) ||
    !paid(s)
  )
    throw Error('Ungültige Fahrzeugbeschaffung.');
}

export function validateWorkshop(s: GameState) {
  const places = workshopPlaces(s);
  if (
    !Number.isFinite(s.workshop.sand) ||
    s.workshop.sand < 0 ||
    s.workshop.sand > sandCapacity(s.network)
  )
    throw Error('Ungültiger Sandbestand im Bw.');
  const queue = s.workshop.queue;
  if (
    (!places && queue.length > 0) ||
    s.consists.filter((c) => c.service?.kind === 'repair').length > places ||
    new Set(queue).size !== queue.length ||
    queue.some(
      (id) =>
        s.vehicles[id]?.kind !== 'locomotive' || !ownVehicle(s.vehicles[id]),
    )
  )
    throw Error('Ungültige Werkstattwarteschlange.');
}
