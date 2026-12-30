import { it, expect } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { purchasedVehicle } from '../../src/simulation/procurement';
import { cityNumber } from '../../src/shared/t11-geometry';
import { cityLayouts } from '../../src/rendering/t11-layout';
import { fleetEntries } from '../../src/site/landing/fleet-data';
import { validateSave } from '../../src/persistence/save';
import { exhaustKind } from '../../src/ui/sound/loco-hearing';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { steamPoints } from '../../src/rendering/steam/steam-points';
import { plateText } from '../../src/rendering/loco-plates';

it.each([
  ['t16', 'preussen', 8115],
  ['t15', 'preussen', 8004],
  ['t141', 'preussen', 8930],
  ['t14', 'preussen', 8504],
  ['t14el', 'elsass', 8521],
] as const)(
  'bestellt %s zweimal mit getrennten Kauf- und Dienstnummern',
  (key, administration, start) => {
    const long = key === 't141';
    const hagans = key === 't15';
    const heavy = key === 't16' || hagans;
    const prefix =
      key === 't16'
        ? 'T 16 · '
        : hagans
          ? 'T 15 · '
          : long
            ? 'T 14.1 · '
            : 'T 14 · ';
    const s = loadingWorld();
    s.ledger.balance = 400000;
    s.ledger.totals.Fracht = 375000;
    const { model } = cityLayouts[key];
    for (let i = 0; i < 2; i++)
      applyCommand(s, { type: 'buyVehicle', model, administration });
    const vehicles = s.purchases.map(purchasedVehicle);
    expect(vehicles.map((v) => v.number)).toEqual([
      prefix + start,
      prefix + (start + 2),
    ]);
    expect(cityNumber(key, 1, 'service')).toBe(prefix + (start + 1));
    expect(plateText('front', vehicles[1].number)).toContain(String(start + 2));
    for (const v of vehicles) {
      expect(v).toMatchObject({
        model,
        administration,
        length: key === 't16' ? 12.5 : hagans ? 11.91 : long ? 14.5 : 13.8,
        maxSpeed: heavy ? 40 : long ? 70 : 65,
        fuel: heavy ? 2500 : long ? 4500 : 4000,
        water: heavy ? 7000 : long ? 14000 : 11000,
      });
      expect(v.purchaseCost).toBeGreaterThan(0);
      expect(v.operatingCost).toBeGreaterThan(0);
      expect(exhaustKind(v)).toBe('goods');
      expect(steamPoints(v).radius).toBe(hagans ? 0.6 : 0.675);
      expect(axlesOf(v)).toHaveLength(heavy ? 5 : 6);
    }
    expect(validateSave(s)).toEqual(s);
  },
);
it('gruppiert beide T 14 im Fuhrpark', () => {
  const group = fleetEntries.find((g) =>
    g.variants.some((v) => v.model === cityLayouts.t14.model),
  );
  expect(group?.variants.map((v) => v.label)).toEqual([
    'Preußen',
    'Elsaß-Lothringen',
  ]);
});

it('versorgt die T 20 mit getrennten Nummern, sieben Rollachsen und Güterzugschlag', () => {
  const s = loadingWorld();
  s.ledger.balance = 400000;
  s.ledger.totals.Fracht = 375000;
  const { model } = cityLayouts.t20;
  for (let i = 0; i < 2; i++)
    applyCommand(s, { type: 'buyVehicle', model, administration: 'preussen' });
  const vehicles = s.purchases.map(purchasedVehicle);
  expect(vehicles.map((v) => plateText('front', v.number))).toEqual([
    '77 002',
    '77 004',
  ]);
  expect(cityNumber('t20', 1, 'service')).toBe('T 20 · 77 003');
  for (const v of vehicles) {
    expect(v).toMatchObject({
      model,
      length: 15.1,
      maxSpeed: 65,
      fuel: 4000,
      water: 12000,
    });
    expect(v.purchaseCost).toBeGreaterThan(0);
    expect(v.operatingCost).toBeGreaterThan(0);
    expect(exhaustKind(v)).toBe('goods');
    expect(steamPoints(v).radius).toBe(0.7);
    expect(axlesOf(v)).toHaveLength(7);
  }
  expect(validateSave(s)).toEqual(s);
});
