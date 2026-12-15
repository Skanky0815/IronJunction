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
