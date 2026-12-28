import { expect, it } from 'vitest';
import { applyCommand } from '../../src/simulation/engine';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { offerFor } from '../../src/simulation/procurement';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { validateSave } from '../../src/persistence/save';
import { book } from '../../src/simulation/ledger';
it.each(['pw4u', 'pw4', 'sax241a', 'sax241b'])(
  'buys and delivers %s with its actual dimensions and costs',
  (key) => {
    const s = loadingWorld(),
      c = wagonClasses.find((c) => c.key === key)!;
    book(s, 'Zugleistung', 50000, 'Testguthaben');
    expect(offerFor(c.model)).toMatchObject({
      price: 35800,
      upkeep: 10.5,
      kind: 'coach',
    });
    applyCommand(s, { type: 'buyVehicle', model: c.model });
    expect(s.ledger.balance).toBe(39200);
    expect(validateSave(s)).toEqual(s);
    applyCommand(s, { type: 'requestFreight' });
    expect(s.vehicles['kauf-1']).toMatchObject({
      model: c.model,
      length: 18.59,
      weight: 32.5,
      capacity: 10,
      load: 0,
      purchaseCost: 35800,
      operatingCost: 10.5,
    });
    expect(s.consists.find((c) => c.id === 'uebergabe')!.vehicleIds).toContain(
      'kauf-1',
    );
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  },
);
