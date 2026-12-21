import { expect, it } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { book, upkeepRate } from '../../src/simulation/ledger';
import { offerFor } from '../../src/simulation/procurement';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { validateSave } from '../../src/persistence/save';
it.each([
  ['gwl', 9900, 3],
  ['pwpostl', 9000, 2.5],
  ['bcl05', 9200, 3],
  ['cl06a', 9100, 2.5],
  ['cl06b', 9100, 2.5],
  ['bay01', 39500, 12],
  ['bay08', 46200, 14],
  ['bay11', 44600, 13.5],
  ['bay06', 32100, 9.5],
  ['ab4u', 46200, 14],
  ['b4u', 46200, 14],
  ['bc4u', 44000, 13],
  ['c4u', 44000, 13],
] as const)(
  'purchases, delivers and restores %s with matching costs and dimensions',
  (key, price, upkeep) => {
    const s = loadingWorld(),
      spec = wagonClasses.find((c) => c.key === key)!;
    book(s, 'Fracht', 200000, 'Testguthaben');
    expect(offerFor(spec.model)).toMatchObject({
      price,
      upkeep,
      kind: 'coach',
    });
    applyCommand(s, { type: 'buyVehicle', model: spec.model });
    expect(s.ledger.balance).toBe(225000 - price);
    expect(validateSave(structuredClone(s))).toEqual(s);
    const previous = upkeepRate(s);
    applyCommand(s, { type: 'requestFreight' });
    expect(s.consists.find((c) => c.id === 'uebergabe')!.vehicleIds).toContain(
      'kauf-1',
    );
    expect(s.vehicles['kauf-1']).toMatchObject({
      model: spec.model,
      administration:
        key.startsWith('bay') ||
        ['bcl05', 'cl06a', 'cl06b', 'gwl', 'pwpostl'].includes(key)
          ? 'bayern'
          : 'preussen',
      length: spec.length,
      weight: spec.weight,
      load: 0,
      owner: 'Rail & Freight',
      purchaseCost: price,
      operatingCost: upkeep,
    });
    expect(upkeepRate(s) - previous).toBe(upkeep);
    expect(s.orders.some((o) => o.vehicleId === 'kauf-1')).toBe(false);
    expect(validateSave(structuredClone(s))).toEqual(s);
  },
);
