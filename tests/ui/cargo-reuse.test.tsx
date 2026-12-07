import { expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { cargoReuseWorld } from '../../src/test-levels/levels/wagen-folgeauftrag';
import { renderShell } from './harness';
import { storeState } from '../../src/simulation/economy-state';
import { planEconomy } from '../../src/simulation/economy';

it('zeigt den einzeln entladenen Wagen als leer und frei statt mit dem alten Auftrag', () => {
  const game = renderShell(cargoReuseWorld(), 'wagen-04');
  expect(screen.queryByText('Leer · frei für neuen Auftrag')).toBeNull();
  game.run(3);
  expect(screen.getByText('Leer · frei für neuen Auftrag')).toBeTruthy();
  expect(game.latest.state.vehicles['wagen-04'].orderId).toBeNull();
  expect(game.latest.state.vehicles['wagen-05'].orderId).not.toBeNull();
});

it('zeigt einen passenden Folgeauftrag mit neuer Ware und Ladestelle', () => {
  const s = cargoReuseWorld();
  const stock = storeState(s, 'saw', 'Schnittholz')!;
  stock.amount += 6;
  stock.produced += 6;
  planEconomy(s);
  const game = renderShell(s, 'wagen-04');
  game.run(3);
  expect(screen.queryByText('Leer · frei für neuen Auftrag')).toBeNull();
  expect(screen.getByText(/Beladen · Schnittholz/)).toBeTruthy();
  expect(game.latest.state.vehicles['wagen-04'].destination).toBe(
    'Sägewerk · Schnittholzgleis',
  );
});
