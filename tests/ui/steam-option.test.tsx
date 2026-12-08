import { afterEach, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';
import {
  setSteamEnabled,
  steamEnabled,
} from '../../src/rendering/steam/steam-option';

const KEY = 'ironjunction.steam';

afterEach(() => {
  window.localStorage.removeItem(KEY);
  window.history.replaceState(null, '', '/');
});

it('keeps steam on by default and remembers the choice', () => {
  expect(steamEnabled()).toBe(true);
  setSteamEnabled(false);
  expect(window.localStorage.getItem(KEY)).toBe('false');
  expect(steamEnabled()).toBe(false);
  setSteamEnabled(true);
  expect(steamEnabled()).toBe(true);
});

it('lets the address override the stored choice', () => {
  setSteamEnabled(true);
  window.history.replaceState(null, '', '/?dampf=aus');
  expect(steamEnabled()).toBe(false);
  setSteamEnabled(false);
  window.history.replaceState(null, '', '/?dampf=an');
  expect(steamEnabled()).toBe(true);
});

it('switches steam in the view options and stores the setting', () => {
  const game = renderShell();
  fireEvent.click(screen.getByRole('button', { name: 'Optionen' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Optionen' }));
  fireEvent.click(dialog.getByRole('tab', { name: 'Ansicht' }));
  const toggle = dialog.getByRole('switch', {
    name: 'Dampf und Rauch anzeigen',
  });
  expect(toggle.getAttribute('aria-checked')).toBe('true');
  fireEvent.click(toggle);
  expect(game.latest.ctx!.ui.view.steam).toBe(false);
  expect(window.localStorage.getItem(KEY)).toBe('false');
  fireEvent.click(toggle);
  expect(game.latest.ctx!.ui.view.steam).toBe(true);
  expect(window.localStorage.getItem(KEY)).toBe('true');
});
