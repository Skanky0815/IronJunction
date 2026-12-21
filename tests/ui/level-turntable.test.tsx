import { expect, it } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { startStation } from '../../src/simulation/district';
import { renderShell } from './harness';

it('zeigt Zufahrt und Stände aus dem Bw und sperrt die Bedienung beim Drehen', () => {
  const game = renderShell(startStation('westhafen'), null);
  game.select({ kind: 'track', id: 'table' });
  const buttons = screen.getAllByRole('button', { name: /^Stand [1-5]/ });
  expect(buttons).toHaveLength(5);
  expect(buttons[2].textContent).toContain('Zufahrt');
  expect(buttons[2].hasAttribute('disabled')).toBe(true);
  fireEvent.click(buttons[4]);
  expect(game.commands.at(-1)).toMatchObject({ type: 'turnTable', stall: 5 });
  expect(buttons.every((b) => b.hasAttribute('disabled'))).toBe(true);
}, 30000);
