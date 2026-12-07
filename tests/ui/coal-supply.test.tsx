import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { stock } from '../../src/simulation/economy-state';
import { scenarios } from '../helpers/scenarios';
import { renderShell } from './harness';

describe('Kohlewagen am Bansen', () => {
  it('unloads through the normal cargo command into the bunker', () => {
    const game = renderShell(scenarios.coalWagonAtBunker());
    game.select({ kind: 'vehicle', id: 'wagen-01' });
    expect(stock(game.latest.state, 'bw', 'Kohle')).toBe(8);
    const details = document.querySelector('.vehicle-details') as HTMLElement;
    fireEvent.click(
      within(details).getByRole('button', { name: 'Ladearbeiten starten' }),
    );
    expect(game.commands.at(-1)).toMatchObject({ type: 'cargo' });
    const cargo = document.querySelector('.cargo-details')?.textContent;
    expect(cargo).toContain('Ladearbeiten');
    expect(cargo).toContain('Bw · Bekohlung');
    expect(cargo).toMatch(/noch \d+ min/);
    game.run(20);
    expect(stock(game.latest.state, 'bw', 'Kohle')).toBeGreaterThan(8);
  });

  it('shows the increased bunker stock in the industry overview after unloading', () => {
    const game = renderShell(scenarios.coalWagonNearlyUnloaded());
    game.run(5);
    expect(stock(game.latest.state, 'bw', 'Kohle')).toBeCloseTo(18, 3);
    fireEvent.click(screen.getByRole('button', { name: 'Betriebe' }));
    const dialog = screen.getByRole('dialog', { name: 'Betriebsübersicht' });
    fireEvent.click(
      within(dialog).getByRole('tab', { name: 'Bw · Bekohlung' }),
    );
    expect(dialog.querySelector('.store-gauge')?.textContent).toContain(
      '18 t / 20 t',
    );
  });
});
