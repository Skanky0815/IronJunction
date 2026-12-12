import { expect, it } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { renderShell, openOptions } from './harness';

function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
}

it('keeps introductory instructions free of startup controls and exposes aids in their own options tab', () => {
  const game = renderShell();
  click('Handbuch');
  const book = screen.getByRole('dialog', { name: 'Handbuch' });
  expect(book.textContent).not.toContain('Dein Einstieg');
  expect(
    screen.queryByRole('button', { name: 'Mit der T 3 loslegen' }),
  ).toBeNull();
  expect(book.querySelector('[role="switch"]')).toBeNull();
  click('Handbuch schließen');
  openOptions();
  expect(
    screen.queryByRole('switch', { name: 'Alle Hilfsmarkierungen' }),
  ).toBeNull();
  fireEvent.click(screen.getByRole('tab', { name: 'Karte & Hilfen' }));
  const aids = screen.getByRole('switch', { name: 'Alle Hilfsmarkierungen' });
  for (const enabled of [false, true]) {
    fireEvent.click(aids);
    expect(aids.getAttribute('aria-checked')).toBe(String(enabled));
    expect(game.latest.ctx!.ui.view).toMatchObject({
      showRoutes: enabled,
      showSignals: enabled,
      showTrackNames: enabled,
      showSelectionFrames: enabled,
      showBlocks: enabled,
      showJourneyTargets: enabled,
      showLoadingZones: enabled,
      showTrackAreas: enabled,
      showCouplers: enabled,
    });
    expect(game.latest.ctx!.ui.panels.debug).toBe(enabled);
  }
  fireEvent.click(screen.getByRole('tab', { name: 'Stellwerk' }));
  fireEvent.change(screen.getByLabelText('Stellwerksbedienung'), {
    target: { value: 'automatic' },
  });
  expect(game.latest.state.interlockingMode).toBe('automatic');
});

it('blocks changing the interlocking mode while a route is prepared and keeps aid controls available', () => {
  const game = renderShell();
  click('2Stellwerk Fw');
  click('Fahrstraße ab Hs W sperren');
  expect(game.latest.state.preparedRoutes).toHaveLength(1);
  openOptions();
  fireEvent.click(screen.getByRole('tab', { name: 'Stellwerk' }));
  const automatic = screen.getByLabelText(
    'Stellwerksbedienung',
  ) as HTMLSelectElement;
  expect(automatic.disabled).toBe(true);
  expect(automatic.title).toBe('Vor Wechsel alle Fahrstraßen auflösen.');
  expect(game.latest.state.interlockingMode).toBe('manual');
  fireEvent.click(screen.getByRole('tab', { name: 'Karte & Hilfen' }));
  const aids = screen.getByRole('switch', {
    name: 'Alle Hilfsmarkierungen',
  }) as HTMLButtonElement;
  expect(aids.disabled).toBe(false);
  fireEvent.click(aids);
  expect(game.latest.ctx!.ui.view.showSelectionFrames).toBe(false);
  expect(game.latest.state.preparedRoutes).toHaveLength(1);
});

it('restores persisted aid choices independently of the visible options tab', () => {
  window.localStorage.setItem('ironjunction.showCouplers', 'false');
  window.localStorage.setItem('ironjunction.showBlocks', 'true');
  window.localStorage.setItem('ironjunction.showSignals', 'invalid');
  const game = renderShell();
  expect(game.latest.ctx!.ui.view.showCouplers).toBe(false);
  expect(game.latest.ctx!.ui.view.showBlocks).toBe(true);
  expect(game.latest.ctx!.ui.view.showSignals).toBe(true);
  openOptions();
  fireEvent.click(screen.getByRole('tab', { name: 'Karte & Hilfen' }));
  fireEvent.click(
    screen.getByRole('switch', { name: 'Kuppelstellen hervorheben' }),
  );
  expect(window.localStorage.getItem('ironjunction.showCouplers')).toBe('true');
  expect(window.localStorage.getItem('ironjunction.showBlocks')).toBe('true');
});
