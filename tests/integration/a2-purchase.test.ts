import { expect, test } from 'vitest';
import { A2_MODEL, a2Regions } from '../../src/shared/a2';
import { validateSave } from '../../src/persistence/save';
import { createWorld } from '../../src/simulation/world';
import {
  buyVehicle,
  deliverPurchases,
  orderedVehicle,
  offers,
} from '../../src/simulation/procurement';
import { setPurchasePickup } from '../../src/simulation/purchase-pickup';
import { g10Plate } from '../../src/rendering/g10-plate';

test('A2 numbers follow each supplier through collection, loading a save and delivery', () => {
  const s = createWorld();
  const available = offers().filter((o) => o.model === A2_MODEL);
  expect(available).toHaveLength(1);
  expect(available[0].suppliers).toEqual(
    expect.arrayContaining([...a2Regions]),
  );
  for (const id of [...a2Regions, ...a2Regions]) buyVehicle(s, A2_MODEL, id);
  const numbers = ['G 8 216', 'Gm 12 514', 'G 8 217', 'Gm 12 515'];
  expect(s.purchases.map((p) => orderedVehicle(s, p).number)).toEqual(numbers);
  const last = s.purchases[3];
  setPurchasePickup(s, last.id, true);
  const saved = validateSave(JSON.parse(JSON.stringify(s)));
  const v = saved.vehicles[last.id];
  expect(v.number).toBe(numbers[3]);
  expect(g10Plate(false, v.administration, v.number).caption?.lines).toEqual([
    '12 515',
    'Gm',
  ]);
  setPurchasePickup(saved, last.id, false);
  expect(deliverPurchases(saved, 1, 0, 100)).toHaveLength(4);
  expect(saved.purchases.map((p) => saved.vehicles[p.id].number)).toEqual(
    numbers,
  );
});

test('a saved regional A2 cannot assume another vehicle number', () => {
  const s = createWorld();
  buyVehicle(s, A2_MODEL, 'mecklenburg');
  const [p] = s.purchases;
  setPurchasePickup(s, p.id, true);
  s.vehicles[p.id].number = 'G 04-41-34';
  expect(() => validateSave(s)).toThrow();
});
