import { expect, it } from 'vitest';
import { startStation } from '../../src/simulation/district';
import { validateSave } from '../../src/persistence/save';
import { buyVehicle, deliverPurchases } from '../../src/simulation/procurement';
import { workshopPlaces } from '../../src/simulation/level-depot';
import { coalSources } from '../../src/simulation/neighbour-coal';
import { setPurchasePickup } from '../../src/simulation/purchase-pickup';
import { deliveryRoute } from '../../src/simulation/delivery-route';

const model = 'Om · Offener Verbandswagen';
it.each([
  ['kleinwalde', 0, []],
  ['falkenried', 2, ['lindenau']],
  ['westhafen', 5, ['k2']],
] as const)('nutzt die Ausstattung von %s', (id, places, sources) => {
  const s = startStation(id, true);
  expect(workshopPlaces(s)).toBe(places);
  expect(s.workshop.sand).toBe(places ? 1500 : 0);
  expect(coalSources(s).map((i) => i.id)).toEqual(sources);
  expect(validateSave(s).workshop).toEqual(s.workshop);
});
it.each(['kleinwalde', 'westhafen'] as const)(
  'sperrt Käufe ohne Lieferweg in %s',
  (id) => {
    const s = startStation(id, false);
    const balance = s.ledger.balance;
    expect(() => buyVehicle(s, model)).toThrow(/Lieferung|lieferung/);
    expect(s.purchases).toHaveLength(0);
    expect(s.ledger.balance).toBe(balance);
  },
);
it('prüft Abholung und Besuchsnummer gegen den Lieferdienst', () => {
  const s = startStation('westhafen', true);
  buyVehicle(s, model);
  const saved = validateSave(s);
  const p = saved.purchases[0];
  expect(() => setPurchasePickup(saved, p.id, true)).toThrow(/Dg/);
  const visit = deliveryRoute(saved)!.visit;
  expect(deliverPurchases(saved, visit, 0, 500)).toEqual([p.id]);
  saved.consists[0].vehicleIds.push(p.id);
  p.visit = visit + 1;
  expect(() => validateSave(saved)).toThrow(/Fahrzeugbeschaffung/);
});
