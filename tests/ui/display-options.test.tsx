import { afterEach, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { act } from 'react';
import { renderShell, openOptions } from './harness';
import { applyTheme } from '../../src/ui/app/display-options';

afterEach(() => {
  window.localStorage.removeItem('ironjunction.darkMode');
  window.localStorage.removeItem('ironjunction.showFps');
  delete document.documentElement.dataset.theme;
});

it('switches dark mode and the FPS display in the view options and keeps them in the browser', () => {
  const game = renderShell();
  const before = structuredClone(game.latest.state);
  openOptions();
  const dialog = within(screen.getByRole('dialog', { name: 'Optionen' }));
  const dark = dialog.getByRole('switch', { name: 'Dunkler Modus' });
  const fps = dialog.getByRole('switch', { name: 'FPS anzeigen' });
  expect(dark.getAttribute('aria-checked')).toBe('false');
  expect(fps.getAttribute('aria-checked')).toBe('false');
  fireEvent.click(dark);
  expect(document.documentElement.dataset.theme).toBe('dark');
  expect(window.localStorage.getItem('ironjunction.darkMode')).toBe('true');
  fireEvent.click(fps);
  expect(window.localStorage.getItem('ironjunction.showFps')).toBe('true');
  expect(game.latest.ctx!.ui.view.shadows).toBeDefined();
  expect(game.latest.state.time).toBe(before.time);
  fireEvent.click(dark);
  expect(document.documentElement.dataset.theme).toBeUndefined();
});

it('applies the stored theme at start', () => {
  window.localStorage.setItem('ironjunction.darkMode', 'true');
  act(() => applyTheme());
  expect(document.documentElement.dataset.theme).toBe('dark');
});
