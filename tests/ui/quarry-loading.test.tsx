import { expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { renderShell } from './harness';
import { quarryGameSetup } from '../../src/review/quarry-game-setup';

it('starts the real loading command, shows progress and leaves partial cargo after stopping', () => {
  const s = quarryGameSetup();
  s.paused = false;
  const game = renderShell(s);
  fireEvent.click(screen.getByRole('button', { name: 'Ladearbeiten starten' }));
  expect(game.commands.at(-1)).toEqual({ type: 'cargo', consistId: 'c1' });
  game.run(15);
  expect(screen.getByTestId('quarry-progress').textContent).toContain(
    'Wagen 1/3',
  );
  const loaded = game.latest.state.vehicles['wagen-01'].load;
  expect(loaded).toBeGreaterThan(0);
  fireEvent.click(
    screen.getByRole('button', { name: 'Fahrauftrag abbrechen' }),
  );
  game.run(2);
  expect(screen.queryByTestId('quarry-progress')).toBeNull();
  expect(game.latest.state.vehicles['wagen-01'].load).toBe(loaded);
  expect(
    screen
      .getByRole('button', { name: 'Ladearbeiten starten' })
      .hasAttribute('disabled'),
  ).toBe(false);
});
