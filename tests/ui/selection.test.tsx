import { describe, expect, it, vi } from 'vitest';
import * as persistence from '../../src/persistence/save';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { renderShell } from './harness';
import { createWorld } from '../../src/simulation/world';
import { scenarios } from '../helpers/scenarios';

describe('Lokauswahl nur auf Spielereingabe', () => {
  it('startet ohne ausgewählte Lok und wählt auch im laufenden Betrieb keine nach', () => {
    const game = renderShell(createWorld(), null);
    expect(game.latest.ctx!.ui.nav.selection).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Tenderlok T 3' })).toBeNull();
    game.send({ type: 'pause' });
    game.run(30);
    expect(game.latest.ctx!.ui.nav.selection).toBeNull();
  });

  it('hebt Auswahl und Verfolgung beim Laden eines Spielstands auf', async () => {
    const load = vi
      .spyOn(persistence, 'loadGame')
      .mockResolvedValue({ state: scenarios.t3OnTrack(), camera: null });
    const saved = vi.spyOn(persistence, 'hasSavedGame').mockResolvedValue(true);
    const game = renderShell();
    const follow = vi.fn(),
      setPose = vi.fn();
    game.latest.ctx!.controls.current = { follow, setPose } as never;
    act(() => game.latest.ctx!.ui.panels.mapLoaded(true));
    fireEvent.click(screen.getByRole('button', { name: 'Menü' }));
    await waitFor(() =>
      expect(
        (screen.getByRole('button', { name: 'Laden' }) as HTMLButtonElement)
          .disabled,
      ).toBe(false),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Laden' }));
    await waitFor(() => expect(follow).toHaveBeenCalledWith(null));
    expect(game.latest.ctx!.ui.nav.selection).toBeNull();
    expect(setPose).toHaveBeenCalledWith(null);
    load.mockRestore();
    saved.mockRestore();
  });
});
