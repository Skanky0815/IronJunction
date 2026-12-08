import { afterEach, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';
import {
  setShadowsEnabled,
  shadowsEnabled,
} from '../../src/rendering/three/shadow-option';

const KEY = 'ironjunction.shadows';

afterEach(() => {
  window.localStorage.removeItem(KEY);
  window.history.replaceState(null, '', '/');
});

it('keeps shadows on by default and remembers the choice', () => {
  expect(shadowsEnabled()).toBe(true);
  setShadowsEnabled(false);
  expect(window.localStorage.getItem(KEY)).toBe('false');
  expect(shadowsEnabled()).toBe(false);
  setShadowsEnabled(true);
  expect(shadowsEnabled()).toBe(true);
});

it('lets the address override the stored choice', () => {
  setShadowsEnabled(true);
  window.history.replaceState(null, '', '/?schatten=aus');
  expect(shadowsEnabled()).toBe(false);
  setShadowsEnabled(false);
  window.history.replaceState(null, '', '/?schatten=an');
  expect(shadowsEnabled()).toBe(true);
});

it('switches shadows in the view options and stores the setting', () => {
  const game = renderShell();
  fireEvent.click(screen.getByRole('button', { name: 'Optionen' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Optionen' }));
  fireEvent.click(dialog.getByRole('tab', { name: 'Ansicht' }));
  const toggle = dialog.getByRole('switch', { name: 'Schatten anzeigen' });
  expect(toggle.getAttribute('aria-checked')).toBe('true');
  fireEvent.click(toggle);
  expect(toggle.getAttribute('aria-checked')).toBe('false');
  expect(game.latest.ctx!.ui.view.shadows).toBe(false);
  expect(window.localStorage.getItem(KEY)).toBe('false');
  fireEvent.click(toggle);
  expect(game.latest.ctx!.ui.view.shadows).toBe(true);
  expect(window.localStorage.getItem(KEY)).toBe('true');
});
