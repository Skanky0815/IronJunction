import { locomotiveClasses } from '../../src/simulation/locomotive-classes';
import { offers } from '../../src/simulation/procurement';
import { book } from '../../src/simulation/ledger';
import { describe, expect, it } from 'vitest';
import { validateSave } from '../../src/persistence/save';
import { railwayIds } from '../../src/shared/railways';
import { ownVehicle } from '../../src/simulation/prices';
import { buyVehicle, deliverPurchases } from '../../src/simulation/procurement';
import { setPurchasePickup } from '../../src/simulation/purchase-pickup';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { createWorld } from '../../src/simulation/world';

const omk = wagonClasses.find((c) => c.key === 'omk')!;
const coach = wagonClasses.find((c) => c.key === 'c3')!;
describe('Bahnverwaltung am Wagen', () => {
  it('behält den gemischten Startbestand als eigene Wagen', () => {
    const s = validateSave(JSON.parse(JSON.stringify(createWorld())));
    const wagons = [1, 2, 3, 4, 5, 6].map((i) => s.vehicles[`wagen-0${i}`]);
    expect(wagons.map((v) => v.administration)).toEqual([
      'preussen',
      'bayern',
      'baden',
      'preussen',
      'sachsen',
      'preussen',
    ]);
    expect(wagons.every(ownVehicle)).toBe(true);
    expect(wagons.map((v) => v.brakeCab)).toEqual([
      false,
      false,
      true,
      true,
      false,
      true,
    ]);
  });

  it('lädt den bisherigen preußischen Startbestand unverändert', () => {
    const s = createWorld();
    for (const id of ['wagen-02', 'wagen-03', 'wagen-05'])
      s.vehicles[id].administration = 'preussen';
    expect(validateSave(s).vehicles['wagen-02'].administration).toBe(
      'preussen',
    );
    s.vehicles['wagen-02'].administration = 'baden';
    expect(() => validateSave(s)).toThrow();
  });

  it.each(railwayIds)(
    'behält %s bei Abholung, Speichern und Lieferung',
    (administration) => {
      const s = createWorld();
      buyVehicle(s, omk.model, administration);
      const [p] = s.purchases;
      expect(p.administration).toBe(administration);
      setPurchasePickup(s, p.id, true);
      const restored = validateSave(JSON.parse(JSON.stringify(s)));
      expect(restored.vehicles[p.id].administration).toBe(administration);
      expect(ownVehicle(restored.vehicles[p.id])).toBe(true);
      setPurchasePickup(restored, p.id, false);
      expect(deliverPurchases(restored, 1, 0, 100)).toEqual([p.id]);
      expect(restored.vehicles[p.id].administration).toBe(administration);
    },
  );
  it.each(railwayIds)(
    'liefert alle drei Bahnpostwagen von %s als eigene Wagen',
    (administration) => {
      const s = createWorld();
      book(s, 'Fracht', 200000, 'Testguthaben');
      for (const key of ['post', 'post4u', 'pwpost']) {
        const c = wagonClasses.find((c) => c.key === key)!;
        buyVehicle(s, c.model, administration);
      }
      const restored = validateSave(structuredClone(s));
      expect(deliverPurchases(restored, 1, 0, 100)).toEqual(
        restored.purchases.map((p) => p.id),
      );
      for (const p of restored.purchases) {
        const car = restored.vehicles[p.id];
        expect(car).toMatchObject({
          model: p.model,
          kind: 'wagon',
          administration,
          load: 0,
          orderId: null,
        });
        expect(ownVehicle(car)).toBe(true);
      }
    },
  );

  it('lehnt eine fremde Bauart vor der Buchung ab', () => {
    const s = createWorld(),
      balance = s.ledger.balance;
    expect(() => buyVehicle(s, coach.model, 'baden')).toThrow(/Verwaltung/);
    expect(s.purchases).toHaveLength(0);
    expect(s.ledger.balance).toBe(balance);
    buyVehicle(s, coach.model);
    expect(s.purchases[0].administration).toBe('preussen');
    s.purchases[0].administration = 'baden';
    expect(() => validateSave(s)).toThrow();
  });
  it('weist einen Widerspruch zwischen Bestellung und Wagen zurück', () => {
    const s = createWorld();
    buyVehicle(s, omk.model, 'sachsen');
    const [p] = s.purchases;
    setPurchasePickup(s, p.id, true);
    s.vehicles[p.id].administration = 'bayern';
    expect(() => validateSave(s)).toThrow();
  });
});

it('übernimmt die Verwaltung der Lokbauart in Bestellung und Fahrzeug', () => {
  const s = createWorld();
  book(s, 'Fracht', 200000, 'Testguthaben');
  const loco = locomotiveClasses.find((c) => c.key === 't3')!;
  expect(s.vehicles['lok-01'].administration).toBe(loco.administration);
  expect(offers().find((o) => o.model === loco.model)?.suppliers).toEqual([
    'preussen',
  ]);
  expect(() => buyVehicle(s, loco.model, 'sachsen')).toThrow(/Verwaltung/);
  expect(s.purchases).toHaveLength(0);
  buyVehicle(s, loco.model, 'preussen');
  const [p] = s.purchases;
  expect(p.administration).toBe('preussen');
  setPurchasePickup(s, p.id, true);
  expect(validateSave(s).vehicles[p.id].administration).toBe('preussen');
  p.administration = 'bayern';
  expect(() => validateSave(s)).toThrow();
});
