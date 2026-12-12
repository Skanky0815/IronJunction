import { expect, it } from 'vitest';
import { applyCommand } from '../../src/simulation/engine';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { offerFor } from '../../src/simulation/procurement';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { validateSave } from '../../src/persistence/save';

it('buys and delivers the Pw3 with the correct coach price, capacity and saved identity', () => {
  const s = loadingWorld(),
    model = wagonClasses.find((c) => c.key === 'pw3')!.model;
  expect(offerFor(model)).toMatchObject({
    kind: 'coach',
    price: 15800,
    upkeep: 4.5,
  });
  applyCommand(s, { type: 'buyVehicle', model });
  expect(s.ledger.balance).toBe(9200);
  expect(validateSave(s)).toEqual(s);
  applyCommand(s, { type: 'requestFreight' });
  expect(s.vehicles['kauf-1']).toMatchObject({
    model,
    kind: 'coach',
    length: 13.2,
    capacity: 6,
    load: 0,
    cargo: 'Leer',
    purchaseCost: 15800,
    operatingCost: 4.5,
  });
  expect(s.consists.find((c) => c.id === 'uebergabe')!.vehicleIds).toContain(
    'kauf-1',
  );
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
});
