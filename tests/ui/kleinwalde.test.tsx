import { departureState } from '../../src/test-levels/levels/e2e-kleinwalde-ausfahrt';
import { expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { kleinwalde } from '../../src/simulation/kleinwalde';
import { renderShell } from './harness';

it('zeigt nur die drei Kleinwalder Ladestellen und ihre Frachten', () => {
  renderShell(kleinwalde());
  fireEvent.click(screen.getByRole('button', { name: 'Betriebe' }));
  const panel = within(
    screen.getByRole('dialog', { name: 'Betriebsübersicht' }),
  );
  expect(panel.getByRole('img', { name: 'Ida Lenz' })).toBeTruthy();
  expect(panel.getByTestId('industry-greeting').textContent).toContain(
    'Kohlewagen',
  );
  expect(panel.getByText('2 von 3 aktiv')).toBeTruthy();
  expect(
    panel.getByRole('progressbar', { name: 'Fortschritt Getreide absacken' }),
  ).toBeTruthy();
  expect(panel.getAllByRole('tab')).toHaveLength(3);
  for (const cargo of ['Stückgut', 'Kartoffeln', 'Getreidesäcke'])
    expect(panel.getByText(cargo)).toBeTruthy();
  expect(panel.queryByText('Kohle')).toBeNull();
  fireEvent.click(panel.getByRole('tab', { name: 'Ladestraße' }));
  expect(panel.getByRole('img', { name: 'Fritz Kroll' })).toBeTruthy();
  expect(panel.getByText('Wartet auf Kohle')).toBeTruthy();
  expect(panel.getByText('Kohle')).toBeTruthy();
  fireEvent.click(panel.getByRole('tab', { name: 'Holzplatz' }));
  expect(panel.getByText('Ladekolonnen')).toBeTruthy();
  expect(panel.getByText('0 im Einsatz · 1 frei')).toBeTruthy();
  expect(panel.getByRole('img', { name: 'Hannes Brink' })).toBeTruthy();
  expect(panel.getByTestId('industry-greeting').textContent).toContain(
    'Erst die Kohle',
  );
  expect(panel.getByText('Rundholz')).toBeTruthy();
});

it('meldet den PmG in Kwf an und blockt die Ausfahrt nach Lindenau vor', () => {
  const game = renderShell(departureState(), null);
  game.select({ kind: 'interlocking', id: 'Kwf' });
  const button = (name: string | RegExp) =>
    screen.getByRole('button', { name }) as HTMLButtonElement;
  const route = () => button('Fahrstraße ab P sperren');
  expect(route().disabled).toBe(true);
  fireEvent.click(button(/bei Lindenau anfragen/));
  const panel = within(screen.getByTestId('line-dispatch-kw-lindenau'));
  expect(panel.getByText(/angenommen/)).toBeTruthy();
  expect(route().disabled).toBe(true);
  fireEvent.click(button('Erlaubnis für Ausfahrt nach Lindenau anfragen'));
  expect(route().disabled).toBe(false);
  fireEvent.click(route());
  expect(
    screen.getByLabelText('Anfangsfeld: ⇢ Ausfahrt · vorgeblockt'),
  ).toBeTruthy();
  expect(button('Signalhebel P umlegen').disabled).toBe(false);
});
