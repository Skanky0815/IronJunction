import { describe, expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { scenarios } from '../helpers/scenarios';
import { renderShell } from './harness';
import { keepsFollowTarget } from '../../src/rendering/world-view-follow';

describe('Kameraverfolgung bei Rangierarbeiten', () => {
  it('keeps following the locomotive through coupling, reversing and splitting', () => {
    const game = renderShell(scenarios.t3BeforeWagonsOnGl2());
    const keeps = () =>
      keepsFollowTarget(
        game.latest.state,
        game.latest.ctx!.ui.nav.selection,
        'lok-01',
      );
    expect(keeps()).toBe(true);
    game.send({ type: 'couple', consistId: 'c1' });
    game.run(60);
    expect(document.querySelector('.consist-heading')?.textContent).toContain(
      '4 Fzg.',
    );
    expect(keeps()).toBe(true);
    game.select({ kind: 'vehicle', id: 'wagen-02' });
    expect(keeps()).toBe(true);
    game.select({ kind: 'vehicle', id: 'lok-01' });
    game.send({ type: 'reverse', consistId: 'c1' });
    expect(keeps()).toBe(true);
    fireEvent.click(
      screen.getByRole('button', { name: 'Nach Fahrzeug 1 trennen' }),
    );
    game.run(60);
    expect(document.querySelector('.consist-heading')).toBeNull();
    expect(game.latest.ctx!.ui.nav.selection).toEqual({
      kind: 'vehicle',
      id: 'lok-01',
    });
    expect(keeps()).toBe(true);
    game.select({ kind: 'vehicle', id: 'wagen-02' });
    expect(keeps()).toBe(false);
  });

  it('keeps following without a selection and ends it for an interlocking', () => {
    const game = renderShell(scenarios.t3BeforeWagonsOnGl2());
    const keeps = () =>
      keepsFollowTarget(
        game.latest.state,
        game.latest.ctx!.ui.nav.selection,
        'lok-01',
      );
    game.select(null);
    expect(keeps()).toBe(true);
    game.select({ kind: 'interlocking', id: 'Fw' });
    expect(keeps()).toBe(false);
  });
});
