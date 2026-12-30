import { storedState } from '../../src/persistence/save-store';
import { fireEvent, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { validateSave } from '../../src/persistence/save';
import { detectRoute } from '../../src/simulation/detected-routes';
import { switchLabel } from '../../src/shared/switch-labels';
import { createGame } from '../../src/simulation/fixed-timetable';
import { kleinwalde } from '../../src/simulation/kleinwalde';
import { renderShell } from './harness';

function lever(label: string, reversed: boolean) {
  const button = screen.getByRole('button', { name: `Hebel ${label} umlegen` });
  expect(button.getAttribute('aria-pressed')).toBe(String(reversed));
  expect(
    button
      .querySelector('.mechanical-lever-art')
      ?.getAttribute('data-reversed'),
  ).toBe(String(reversed));
  return button;
}

it.each([createGame, kleinwalde])(
  'starts with all switch levers up in %s',
  (start) => {
    const state = start();
    const game = renderShell(state, null);
    for (const box of state.network.interlockings) {
      game.select({ kind: 'interlocking', id: box.id });
      for (const id of box.switchIds)
        lever(switchLabel(state.network, id), false);
    }
  },
);

it('behält beim Laden die abzweigende Lage von Fw 5 als Minusstellung', () => {
  const game = renderShell(createGame());
  game.select({ kind: 'interlocking', id: 'Fw' });
  const label = switchLabel(game.latest.state.network, 'W08');
  expect(label).toBe('Fw · 5');
  expect(lever(label, false).title).toContain('gerader Strang (+)');
  fireEvent.click(lever(label, false));
  expect(lever(label, true).title).toContain('Abzweig (−)');
  const save = storedState(game.latest.state);
  expect(save).not.toHaveProperty('switchDefaults');
  game.unmount();
  const restored = renderShell(validateSave(save));
  restored.select({ kind: 'interlocking', id: 'Fw' });
  const branch = () =>
    restored.latest.state.network.switches.find((sw) => sw.id === 'W08')
      ?.active;
  expect(branch()).toBe('g3');
  fireEvent.click(lever(label, true));
  expect(branch()).toBe('g4');
  lever(label, false);
});

it('führt in Falkenried über Fo 2 in + nach Gleis 5 und in − nach Gleis 4', () => {
  const game = renderShell(createGame());
  game.select({ kind: 'interlocking', id: 'Fo' });
  expect(lever('Fo · 2', false).title).toContain('gerader Strang (+)');
  fireEvent.click(lever('Fo · 5', false));
  expect(detectRoute(game.latest.state, 'N')?.edgeId).toBe('g4');
  fireEvent.click(lever('Fo · 2', false));
  expect(lever('Fo · 2', true).title).toContain('Abzweig (−)');
  expect(detectRoute(game.latest.state, 'N')?.edgeId).toBe('g3');
});
