import { createWorld } from '../../src/simulation/world';
import { expect, it } from 'vitest';
import { orderDuration } from '../../src/simulation/economy-wagons';
import { wagonClasses } from '../../src/simulation/wagon-classes';

const s = createWorld();
const model = (key: string) => wagonClasses.find((c) => c.key === key)!.model;

it('lässt einen vollen Rundholzwagen deutlich länger entladen als eine Schicht kurz ist', () => {
  const logs = orderDuration(
    model('hh'),
    {
      commodity: 'Rundholz',
      amount: 30,
      operation: 'unload',
    },
    s,
  );
  expect(logs).toBe(115 * 60);
  expect(logs).toBeLessThan(2 * 3600);
});

it('trennt Laden und Entladen nach Grundzeit und Tonnage', () => {
  const load = (amount: number) =>
    orderDuration(
      model('sml'),
      {
        commodity: 'Schnittholz',
        amount,
        operation: 'load',
      },
      s,
    );
  expect(load(14) - load(7)).toBe(7 * 5 * 60);
  expect(load(0)).toBe(6 * 60);
  expect(
    orderDuration(
      model('g'),
      {
        commodity: 'Stückgut',
        amount: 10,
        operation: 'unload',
      },
      s,
    ),
  ).toBe(85 * 60);
});

it('behält für Schotter die bisherige Wagenzeit', () => {
  expect(
    orderDuration(
      model('omk'),
      {
        commodity: 'Schotter',
        amount: 15,
        operation: 'load',
      },
      s,
    ),
  ).toBe(90);
});

it('lässt Kohle am Bansen wie von Hand geschippt entladen', () => {
  expect(
    orderDuration(
      model('omk'),
      {
        commodity: 'Kohle',
        amount: 15,
        operation: 'unload',
      },
      s,
    ),
  ).toBe(70 * 60);
});
