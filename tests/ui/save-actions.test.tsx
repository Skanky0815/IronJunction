import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import * as persistence from '../../src/persistence/save';
import { createWorld } from '../../src/simulation/world';
import { SaveActions } from '../../src/ui/app/SaveActions';
import { renderWithGame } from './harness';

it('announces a loaded save only after the simulation confirms restoration', async () => {
  const state = createWorld();
  const load = vi.spyOn(persistence, 'loadGame').mockResolvedValue(state);
  let finish!: () => void;
  const pending = new Promise<void>((resolve) => (finish = resolve));
  const restore = vi.fn(() => pending),
    notify = vi.fn();
  renderWithGame((ctx) => (
    <SaveActions ctx={{ ...ctx, restore, ui: { ...ctx.ui, notify } }} />
  ));
  fireEvent.click(screen.getByRole('button', { name: 'Spielstand laden' }));
  await waitFor(() => expect(restore).toHaveBeenCalledWith(state));
  expect(notify).not.toHaveBeenCalled();
  await act(async () => {
    finish();
    await pending;
  });
  expect(notify).toHaveBeenCalledWith('Spielstand geladen.');
  load.mockRestore();
});
