import { describe, expect, it } from 'vitest';
import { FALKENRIED_SUPPLY } from '../../src/levels/falkenried/industries';
import { WESTHAFEN_INDUSTRIES } from '../../src/levels/westhafen/industries';
import { NEED_IDS, NEEDS } from '../../src/shared/needs';
import { TOWNS } from '../../src/shared/towns';
import type { Commodity, GameState } from '../../src/shared/types';
import { validateSave } from '../../src/persistence/save';
import { startStation } from '../../src/simulation/district';
import { tickProduction } from '../../src/simulation/economy-production';
import {
  acceptance,
  freeCapacity,
  industryState,
  storeState,
} from '../../src/simulation/economy-state';
import { deliverToNeighbour } from '../../src/simulation/economy-wagons';
import { applyCommand } from '../../src/simulation/engine';
import { openSeconds } from '../../src/simulation/night-production';
import { loadingSources } from '../../src/simulation/wagon-source';

const HOUR = 3600;

function fullDay(s: GameState) {
  for (let t = 0; t < 24 * HOUR; t += 10) {
    s.time += 10;
    tickProduction(s, 10);
  }
}

function consumption(s: GameState, id: string) {
  const { stores } = industryState(s, id);
  for (const x of stores) x.amount = 500;
  s.time = 0;
  fullDay(s);
  const before = stores.map((x) => x.consumed);
  fullDay(s);
  return (goods: readonly Commodity[]) =>
    stores.reduce(
      (sum, x, i) =>
        goods.includes(x.commodity) ? sum + x.consumed - before[i] : sum,
      0,
    );
}

function freeCoalWagon() {
  const s = startStation('westhafen');
  const id = s.consists.find((c) => c.id === 'offene')!.vehicleIds[0];
  applyCommand(s, {
    type: 'cancelTransport',
    transportId: s.orders.find((o) => o.vehicleId === id)!.transportId,
  });
  return { s, wagon: s.vehicles[id] };
}

describe('Stadtbedarf Westhafen', () => {
  it('verbraucht am Ladehof genau den Tagesbedarf einer Kreisstadt', () => {
    const used = consumption(startStation('westhafen'), 'g4');
    for (const need of NEED_IDS)
      expect(used(NEEDS[need].goods), need).toBeCloseTo(
        TOWNS.kreisstadt.needs[need],
        4,
      );
  });

  it('rechnet Falkenried mit seinem eigenen Bedarf an Kohle und Fisch', () => {
    const used = consumption(startStation('westhafen'), 'falkenried');
    expect(used(['Kohle'])).toBeCloseTo(FALKENRIED_SUPPLY.Kohle!, 4);
    expect(used(['Seefisch'])).toBeCloseTo(FALKENRIED_SUPPLY.Seefisch!, 4);
  });

  it('gewinnt im Hafen mehr, als Westhafen und Falkenried am Tag brauchen', () => {
    const s = startStation('westhafen');
    const need = (c: Commodity) =>
      consumption(s, 'g4')([c]) + consumption(s, 'falkenried')([c]);
    for (const site of WESTHAFEN_INDUSTRIES.filter((i) => i.id !== 'g4')) {
      const [{ outputs, duration }] = site.recipes;
      const daily =
        (outputs[0].amount * openSeconds(site.hours, 0, 24 * HOUR)) / duration;
      expect(daily, site.id).toBeGreaterThan(need(outputs[0].commodity));
    }
  });

  it('meldet zum Start sechs Wagen Kohle an und lässt Kohle für Bw und Falkenried übrig', () => {
    const coal = startStation('westhafen').economy.transports.filter(
      (t) => t.commodity === 'Kohle',
    );
    const amount = (to: string) =>
      coal.filter((t) => t.to === to).reduce((sum, t) => sum + t.amount, 0);
    expect(amount('g4')).toBeGreaterThanOrEqual(90);
    expect(amount('bw')).toBeGreaterThan(0);
    expect(amount('falkenried')).toBeGreaterThan(0);
  });
});

describe('Großstadt als Abnehmer', () => {
  it('bekommt ohne Auswahl des Spielers keine Ware', () => {
    const s = startStation('westhafen');
    expect(s.economy.transports.some((t) => t.to === 'grossstadt')).toBe(false);
    expect(acceptance(s, 'grossstadt', 'Kohle')).toBe(Infinity);
    expect(acceptance(s, 'g4', 'Kohle')).toBe(freeCapacity(s, 'g4', 'Kohle'));
  });

  it('verbucht eine gewählte Ladung bei der Ankunft genau einmal', () => {
    const { s, wagon } = freeCoalWagon();
    const route = { from: 'k2', to: 'grossstadt', commodity: 'Kohle' } as const;
    expect(loadingSources(s, wagon)).toContainEqual(
      expect.objectContaining(route),
    );
    applyCommand(s, {
      type: 'assignWagonSource',
      vehicleId: wagon.id,
      ...route,
    });
    const order = s.orders.find((o) => o.vehicleId === wagon.id)!;
    expect(order).toMatchObject({ to: 'grossstadt', amount: 15 });
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    wagon.load = 15;
    order.phase = 'ready';
    deliverToNeighbour(s, order);
    const store = storeState(s, 'grossstadt', 'Kohle')!;
    expect(store.amount + store.consumed).toBeCloseTo(15);
    expect(wagon.load).toBe(0);
    expect(order.phase).toBe('collected');
  });
});
