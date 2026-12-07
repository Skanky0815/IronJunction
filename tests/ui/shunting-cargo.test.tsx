import { expect, it } from 'vitest';
import { act, fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';
import { quarryGameSetup } from '../../src/review/quarry-game-setup';

it('offers only supported actions for planned wagons and sends explicit loading steps', () => {
  const game = renderShell(quarryGameSetup());
  const panel = within(screen.getByTestId('shunting-panel'));
  fireEvent.click(panel.getByRole('button', { name: 'Auf der Karte wählen' }));
  const picker = game.latest.ctx!.ui.nav.picker!;
  const track = { kind: 'track' as const, edgeId: 'mine', distance: 100 };
  expect(picker.preview?.(track)).toMatchObject({ kind: 'load' });
  act(() => picker.pick(track));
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
