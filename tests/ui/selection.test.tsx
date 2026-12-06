import { describe, expect, it, vi } from 'vitest';
import * as persistence from '../../src/persistence/save';
import { SaveActions } from '../../src/ui/app/SaveActions';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { renderShell, renderWithGame } from './harness';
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
      .mockResolvedValue(scenarios.t3OnTrack());
    const follow = vi.fn();
    const game = renderWithGame((ctx) => {
      ctx.controls.current = { follow } as never;
      return <SaveActions ctx={ctx} />;
    });
    expect(game.latest.ctx!.ui.nav.selection).toEqual({
      kind: 'vehicle',
      id: 'lok-01',
    });
    fireEvent.click(screen.getByRole('button', { name: 'Spielstand laden' }));
    await waitFor(() => expect(follow).toHaveBeenCalledWith(null));
    expect(game.latest.ctx!.ui.nav.selection).toBeNull();
    load.mockRestore();
  });
});
