import {
  bindKey,
  keysFor,
  resetAllBindings,
} from '../../src/ui/keyboard/bindings';
import { act, fireEvent, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { startAtStation } from '../../src/ui/menu/menu-actions';
import { stationLevels } from '../../src/levels/catalog';
import { startStation } from '../../src/simulation/district';
import { stationUrl } from '../../src/test-levels/requested';
import { tripText } from '../../src/ui/transfers/trip-text';
import type { TransferTrip } from '../../src/shared/types';
import { renderShell } from './harness';
import { resolveAction } from '../../src/ui/keyboard/resolve';
import { jumpActions } from '../../src/ui/jump/jump-actions';
import { afterEach, describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { buildTestLevel } from '../../src/test-levels/levels';
import {
  levelTargets,
  jumpView,
  modalOpen,
} from '../../src/ui/jump/jump-targets';
import { JUMP_ACTIONS } from '../../src/ui/jump/jump-actions';
import { actionsFor } from '../../src/ui/keyboard/actions';
import { BROWSER_KEYS } from '../../src/ui/keyboard/keys';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Sprungziele', () => {
  it('kennt für jedes Ziel einen Kartenpunkt in Falkenried', () => {
    const { network } = createWorld();
    for (const t of levelTargets(stationLevels[0])) {
      const view = jumpView(network, t.id);
      expect(view, t.id).not.toBeNull();
      expect(Number.isFinite(view!.point.x)).toBe(true);
      expect(Number.isFinite(view!.point.y)).toBe(true);
    }
    expect(jumpView(network, 'station')!.scale).toBeLessThan(
      jumpView(network, 'Fw')!.scale,
    );
  });

  it('belegt die Ziffern ohne Konflikt mit anderen Kürzeln', () => {
    const { network } = createWorld();
    const keys = jumpActions(network).flatMap(({ action }) => action.keys);
    expect(keys).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9']);
    for (const key of keys) {
      expect(BROWSER_KEYS).not.toContain(key);
      expect(
        actionsFor(network).filter((a) => a.keys.includes(key)),
      ).toHaveLength(1);
    }
  });

  it('springt nicht, solange ein Dialog offen ist', () => {
    expect(modalOpen()).toBe(false);
    const dialog = document.createElement('section');
    dialog.setAttribute('aria-modal', 'true');
    document.body.append(dialog);
    expect(modalOpen()).toBe(true);
    expect(JUMP_ACTIONS[0].action.run({} as never)).toBe(false);
  });

  it('lässt in Testebenen fehlende Ziele weg, statt abzustürzen', () => {
    const { network } = buildTestLevel('e2e-testgleis');
    for (const t of levelTargets(stationLevels[0]))
      expect(() => jumpView(network, t.id)).not.toThrow();
    expect(jumpView(network, 'Fw')).toBeNull();
  });
});

it.each(stationLevels)('nutzt Ziele und Rückfahrttexte von $id', (level) => {
  const state = startStation(level.id);
  const game = renderShell(state);
  const ctx = game.latest.ctx!;
  const actions = jumpActions(state.network);
  const ids = actions.filter((j) => !j.target.hidden).map((j) => j.target.id);
  const boxes = state.network.interlockings.filter(
    (b) => !level.camera.blocks?.includes(b.id),
  );
  expect(ids.sort()).toEqual(
    [
      'station',
      ...boxes.map((b) => b.id),
      ...level.sites.filter((s) => !s.external).map((s) => s.id),
    ].sort(),
  );
  expect(document.querySelectorAll('.jump-bar button')).toHaveLength(
    ids.length,
  );
  for (const { target, action } of actions) {
    const view = jumpView(state.network, target.id)!;
    expect(
      [view.point.x, view.point.y, view.scale].every(Number.isFinite),
    ).toBe(true);
    for (const key of action.keys) expect(resolveAction(ctx, key)).toBe(action);
  }
  expect(stationUrl(level.id, 'spiel').searchParams.get('station')).toBe(
    level.id,
  );
  const trip = {
    phase: 'entering',
    train: { number: 52, category: 'Lz' },
  } as TransferTrip;
  expect(tripText(state, trip)).toContain('in ' + level.station.name + ' ein');
});

it.each(stationLevels)(
  'startet $id erneut und bedient Stellwerke über dieselbe Aktion',
  async (level) => {
    const game = renderShell(startStation(level.id));
    const ctx = game.latest.ctx!;
    ctx.controls.current = { follow: vi.fn(), setPose: vi.fn() } as never;
    act(() => {
      ctx.ui.panels.mapLoaded(true);
      ctx.ui.menu.setMenu('pause');
    });
    await act(async () => startAtStation(game.latest.ctx!, level.id));
    expect(
      screen.getByRole('dialog', { name: 'Begrüßung' }).textContent,
    ).toContain('Willkommen in ' + level.station.name + '.');
    fireEvent.click(screen.getByRole('button', { name: 'Dienst antreten' }));
    const focus = vi.fn();
    game.latest.ctx!.controls.current = { focus } as never;
    const action = resolveAction(game.latest.ctx!, '2')!;
    fireEvent.click(
      document.querySelector('[data-guide="' + action.id + '"]')!,
    );
    expect(focus).toHaveBeenCalledOnce();
    expect(game.latest.ctx!.ui.nav.selection).toEqual({
      kind: 'interlocking',
      id: level.camera.boxes[0],
    });
  },
);
it('speichert Sprungtasten je Bahnhof', () => {
  const actions = stationLevels.map(
    (l) => jumpActions(startStation(l.id).network)[0].action,
  );
  try {
    bindKey(actions[1], '2');
    expect(actions.map((a) => keysFor(a))).toEqual(
      actions.map((_, i) => [i === 1 ? '2' : '1']),
    );
  } finally {
    resetAllBindings();
  }
});
