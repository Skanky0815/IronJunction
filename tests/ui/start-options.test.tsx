import { expect, it } from 'vitest';
import { act, fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';

function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
}

it('offers beginner aids on first start and switches all options and the real interlocking mode', () => {
  window.localStorage.removeItem('ironjunction.handbookOnStart');
  const game = renderShell();
  expect(screen.queryByRole('dialog', { name: 'Handbuch' })).toBeNull();
  act(() => game.latest.ctx!.ui.panels.openStartHandbook());
  const book = screen.getByRole('dialog', { name: 'Handbuch' });
  const scope = within(book);
  expect(
    scope.getByRole('region', { name: 'Dein Einstieg' }).textContent,
  ).toContain('Neu hier?');
  expect(book.textContent).toContain('Optionen → Ansicht wieder ausschalten');
  const aids = scope.getByRole('switch', { name: 'Alle Hilfsmarkierungen' });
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
    });
    expect(game.latest.ctx!.ui.panels.debug).toBe(enabled);
  }
  fireEvent.click(
    scope.getByRole('switch', { name: 'Automatische Stellwerke' }),
  );
  expect(game.commands.at(-1)).toEqual({
    type: 'interlockingMode',
    mode: 'automatic',
  });
  expect(game.latest.state.interlockingMode).toBe('automatic');
  expect(
    scope
      .getByRole('switch', { name: 'Automatische Stellwerke' })
      .getAttribute('aria-checked'),
  ).toBe('true');
  click('Handbuch schließen');
  click('Optionen');
  fireEvent.click(screen.getByRole('tab', { name: 'Stellwerk' }));
  expect(
    (screen.getByLabelText('Stellwerksbedienung') as HTMLSelectElement).value,
  ).toBe('automatic');
  fireEvent.click(screen.getByRole('tab', { name: 'Ansicht' }));
  expect(
    screen
      .getByRole('switch', { name: 'Gleisbelegung anzeigen' })
      .getAttribute('aria-checked'),
  ).toBe('true');
});

it('blocks changing the startup interlocking mode while a route is prepared and keeps aid controls available', () => {
  const game = renderShell();
  click('Stellwerke');
  click('Fahrstraße ab SpW sperren');
  expect(game.latest.state.preparedRoutes).toHaveLength(1);
  click('Handbuch');
  const book = within(screen.getByRole('dialog', { name: 'Handbuch' }));
  const automatic = book.getByRole('switch', {
    name: 'Automatische Stellwerke',
  }) as HTMLButtonElement;
  expect(automatic.disabled).toBe(true);
  expect(
    book.getByText('Vor dem Wechsel alle Fahrstraßen auflösen.'),
  ).toBeTruthy();
  const commands = game.commands.length;
  fireEvent.click(automatic);
  expect(game.commands).toHaveLength(commands);
  expect(game.latest.state.interlockingMode).toBe('manual');
  const aids = book.getByRole('switch', {
    name: 'Alle Hilfsmarkierungen',
  }) as HTMLButtonElement;
  expect(aids.disabled).toBe(false);
  fireEvent.click(aids);
  expect(game.latest.ctx!.ui.view.showSelectionFrames).toBe(false);
  expect(game.latest.state.preparedRoutes).toHaveLength(1);
});
