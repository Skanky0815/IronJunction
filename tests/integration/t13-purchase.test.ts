import { it, expect } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { purchasedVehicle } from '../../src/simulation/procurement';
import { t13Keys, t13Layouts } from '../../src/shared/t13-layout';
import { fleetEntries } from '../../src/site/landing/fleet-data';
import { validateSave } from '../../src/persistence/save';
it.each(t13Keys)('bestellt %s zweimal bei der passenden Verwaltung', (key) => {
  const s = loadingWorld();
  s.ledger.balance = 400000;
  s.ledger.totals.Fracht = 375000;
  const { model } = t13Layouts[key];
  const administration = (
    {
      t13: 'preussen',
      t13o: 'oldenburg',
      t131: 'oldenburg',
      t131p: 'preussen',
      t13el: 'elsass',
    } as const
  )[key];
  for (let i = 0; i < 2; i++)
    applyCommand(s, { type: 'buyVehicle', model, administration });
  const vehicles = s.purchases.map(purchasedVehicle);
  expect(vehicles).toHaveLength(2);
  expect(vehicles[0].number).not.toEqual(vehicles[1].number);
  for (const v of vehicles)
    expect(v).toMatchObject({
      model,
      administration,
      length: 11.1,
      maxSpeed: 45,
    });
  if (key === 't131' || key === 't131p') {
    expect(vehicles.map((v) => v.number)).toEqual(
      key === 't131p'
        ? ['T 13.1 · 7910', 'T 13.1 · 7911']
        : ['T 13.1 · 286', 'T 13.1 · 287'],
    );
    expect(vehicles[0]).toMatchObject({
      fuel: 2500,
      water: 7000,
      weight: 65.4,
      power: 440,
    });
  }
  expect(validateSave(s)).toEqual(s);
});
it('gruppiert T 13 und T 13.1 auf einer Karte', () => {
  const group = fleetEntries.find((g) =>
    g.variants.some((v) => v.model === t13Layouts.t13.model),
  );
  expect(group?.variants.map((v) => v.label)).toEqual([
    'Preußen · T 13',
    'Oldenburg · T 13',
    'Elsaß-Lothringen',
    'Oldenburg · T 13.1',
    'Preußen · T 13.1',
  ]);
});
