import { expect, it } from 'vitest';
import { railwayIds } from '../../src/shared/railways';
import { workVariants } from '../../src/shared/work-wagon-variants';
import { createWorld } from '../../src/simulation/world';
import {
  buyVehicle,
  offerFor,
  deliverPurchases,
} from '../../src/simulation/procurement';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { setPurchasePickup } from '../../src/simulation/purchase-pickup';
import { validateSave } from '../../src/persistence/save';
import { catalogEntries } from '../../src/ui/catalog/catalog-source';

it('lists all X models under one entry for all five railways', () => {
  const entries = catalogEntries().filter(
    (e) => e.title === 'X' && e.suppliers.includes('preussen'),
  );
  expect(entries).toHaveLength(1);
  expect(entries[0].suppliers).toEqual(railwayIds);
  expect(entries[0].variants?.map((v) => v.portrait.model)).toEqual(
    workVariants.map((v) => v.model),
  );
});

it.each(railwayIds)(
  'retains the three X models for %s on pickup and delivery',
  (administration) => {
    for (const { model, stand } of workVariants) {
      const s = createWorld();
      const offer = offerFor(model)!;
      expect(offer.suppliers).toEqual(railwayIds);
      const start = s.ledger.balance;
      buyVehicle(s, model, administration);
      expect(s.ledger.balance).toBe(start - offer.price);
      const [p] = s.purchases;
      setPurchasePickup(s, p.id, true);
      const restored = validateSave(JSON.parse(JSON.stringify(s)));
      expect(restored.vehicles[p.id]).toMatchObject({
        model,
        administration,
        brakeCab: stand === 'house',
        load: 0,
        length: 7,
        capacity: 10,
      });
      expect(brakeEquipment(restored.vehicles[p.id])).toMatchObject({
        handWeight: stand === 'plain' ? 0 : 8,
        openStand: stand === 'platform',
      });
      setPurchasePickup(restored, p.id, false);
      expect(deliverPurchases(restored, 1, 0, 100)).toEqual([p.id]);
      expect(restored.vehicles[p.id]).toMatchObject({ model, administration });
    }
  },
);
