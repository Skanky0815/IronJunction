import { expect, it } from 'vitest';
import { createGame } from '../../src/simulation/fixed-timetable';
import { visitingFleet } from '../../src/simulation/world-fleet';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { offerFor } from '../../src/simulation/procurement';
import {
  wagonClasses,
  wagonClass,
  wagonSpec,
} from '../../src/simulation/wagon-classes';
import { catalogEntries } from '../../src/ui/catalog/catalog-source';
import { validateSave } from '../../src/persistence/save';
import { ommkVehicleVariant } from '../../src/rendering/ommk-vehicle';

it.each(['ommk', 'otmmk'])(
  'buys and delivers %s with valid dimensions and cargo capability',
  (key) => {
    const c = wagonClasses.find((c) => c.key === key)!;
    const s = loadingWorld();
    expect(offerFor(c.model)?.price).toBeGreaterThan(0);
    expect(catalogEntries().some((e) => e.id === key)).toBe(true);
    applyCommand(s, { type: 'buyVehicle', model: c.model });
    const purchase = s.purchases.at(-1)!;
    expect(purchase).toBeDefined();
    applyCommand(s, { type: 'requestFreight' });
    const v = s.vehicles[purchase.id];
    expect(v).toMatchObject(wagonSpec(c.model, key === 'otmmk'));
    expect(v.capacity).toBe(20);
    expect(s.consists.find((x) => x.id === 'uebergabe')!.vehicleIds).toContain(
      v.id,
    );
    expect(validateSave(s)).toEqual(s);
    expect(ommkVehicleVariant({ ...v, load: 20, cargo: 'Schotter' })).toMatch(
      /Gravel$/,
    );
    expect(ommkVehicleVariant({ ...v, load: 20, cargo: 'Kohle' })).toMatch(
      /Coal$/,
    );
  },
);

it('runs both models in goods services and preserves the cab restrictions', () => {
  const s = createGame();
  const dg = Object.values(s.vehicles).filter(
    (v) => v.owner === 'Durchgangsgüterverkehr',
  );
  for (const key of ['ommk', 'otmmk']) {
    expect(dg.some((v) => wagonClass(v.model)?.key === key)).toBe(true);
  }
  const visiting = Object.values(
    visitingFleet(
      s,
      [
        { classKey: 'ommk', brakeCab: false },
        { classKey: 'otmmk', brakeCab: true },
      ],
      2,
    ),
  );
  expect(visiting.some((v) => wagonClass(v.model)?.key === 'ommk')).toBe(true);
  expect(visiting.some((v) => wagonClass(v.model)?.key === 'otmmk')).toBe(true);
  const ot = wagonClasses.find((c) => c.key === 'otmmk')!;
  expect(wagonSpec(ot.model, false)).toMatchObject({
    brakeCab: true,
    length: 9.1,
  });
  expect(validateSave(s)).toEqual(s);
});
