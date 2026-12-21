import { it, expect } from 'vitest';
import { screen, within } from '@testing-library/react';
import { startStation } from '../../src/simulation/district';
import { renderShell } from './harness';
it.each([
  ['kleinwalde', 't11-01', false],
  ['westhafen', 'hafen-t16', true],
  ['falkenried', 'lok-01', true],
] as const)('zeigt nur örtliche Rangierangebote in %s', (id, loco, form) => {
  const game = renderShell(startStation(id));
  game.select({ kind: 'vehicle', id: loco });
  const panel = within(screen.getByTestId('shunting-panel'));
  expect(panel.getByText('Zustellung planen')).toBeTruthy();
  expect(!!panel.queryByText('Zug bilden')).toBe(form);
});
