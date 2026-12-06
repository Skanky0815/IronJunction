import { expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';
import { quarryGameSetup } from '../../src/review/quarry-game-setup';

it('offers only supported actions for planned wagons and sends explicit loading steps', () => {
  const game = renderShell(quarryGameSetup());
  const panel = within(screen.getByTestId('shunting-panel'));
  const kinds = panel.getByLabelText('Schrittart') as HTMLSelectElement;
  expect([...kinds.options].map((o) => o.value)).toContain('load');
  expect([...kinds.options].map((o) => o.value)).not.toContain('unload');
  fireEvent.change(kinds, { target: { value: 'load' } });
  fireEvent.change(panel.getByLabelText('Ziel des Schritts'), {
    target: { value: 'mine' },
  });
  fireEvent.click(panel.getByRole('button', { name: 'Hinzufügen' }));
  expect(
    panel.getByRole('list', { name: 'Geplante Schritte' }).textContent,
  ).toContain('Beladen Schotterwerk');
  fireEvent.click(panel.getByRole('button', { name: 'Auftrag übernehmen' }));
  expect(game.latest.state.shunting[0].steps[0]).toMatchObject({
    kind: 'load',
    site: 'mine',
  });
  expect(game.commands.at(-1)?.type).toBe('planShunting');
});
