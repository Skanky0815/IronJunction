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

it('wendet auf dem gewählten Stand und sperrt eine zweite Drehung', () => {
  const game = renderShell(startStation('westhafen'), null);
  game.select({ kind: 'track', id: 'table' });
  const reverse = screen.getByRole('button', { name: 'Bühne um 180° drehen' });
  fireEvent.click(reverse);
  expect(game.commands.at(-1)).toEqual({ type: 'turnTable', reverse: true });
  expect(reverse.hasAttribute('disabled')).toBe(true);
  expect(screen.getByText('Dreht zu Stand 3')).toBeTruthy();
}, 30000);
