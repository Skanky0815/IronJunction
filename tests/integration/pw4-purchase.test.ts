import { baggageWagon } from '../../src/simulation/passenger-baggage';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import { expect, it } from 'vitest';
import { applyCommand } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { offerFor } from '../../src/simulation/procurement';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { validateSave } from '../../src/persistence/save';
import { book } from '../../src/simulation/ledger';
import { p8GameSetup } from '../../src/review/p8-game-setup';
it.each(['pw4u', 'pw4'])(
  'buys and delivers %s with its actual dimensions and costs',
  (key) => {
    const s = createWorld(),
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
it('runs the Pw4ü behind the P8 while retaining the Pw3 in the passenger service', () => {
  const s = p8GameSetup(),
    c = s.consists.find((c) => c.id === s.express!.consistId)!;
  expect(
    wagonClasses.find((w) => w.model === s.vehicles[c.vehicleIds[1]].model)
      ?.key,
  ).toBe('pw4u');
  expect(wagonClasses.find((w) => w.model === baggageWagon().model)?.key).toBe(
    'pw3',
  );
  expect(validateSave(s)).toEqual(s);
});
it('keeps an existing v62 D-train with its original Pw3 loadable without replacing saved stock', () => {
  const s = p8GameSetup(),
    id = s.consists.find((c) => c.id === s.express!.consistId)!.vehicleIds[1];
  const c = wagonClasses.find((c) => c.key === 'pw3')!;
  s.vehicles[id] = {
    ...wagonVehicle(c, {
      id,
      number: 'K.P.E.V. Pw3 41201',
      owner: 'Schnellzugdienst',
    }),
    facing: -1,
    cargo: 'Gepäck',
    load: 2,
    destination: 'Durchfahrt',
  };
  expect(validateSave(s)).toEqual(s);
});
