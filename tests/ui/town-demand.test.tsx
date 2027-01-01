import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { freightPreview } from '../../src/test-levels/regional-freight';
import { renderShell } from './harness';

afterEach(cleanup);

it.each(['Rosenburg', 'Kleinwalde', 'Eichenfeld', 'Großstadt', 'Oststadt'])(
  'zeigt in %s dieselbe Betriebsübersicht wie beim direkten Nachbarn',
  (name) => {
    renderShell(freightPreview().home.state, null);
    fireEvent.click(screen.getByRole('button', { name: 'Streckenübersicht' }));
    fireEvent.click(screen.getByRole('button', { name: 'Bahnhof ' + name }));
    const details = within(screen.getByRole('region', { name: 'Details' }));
    for (const title of [
      'Übergabe',
      'Gleise',
      'Eingang',
      'Verarbeitung',
      'Ausgang',
      'Wagenbedarf melden',
    ])
      expect(details.getByText(title)).toBeTruthy();
    expect(
      details.getByRole('region', { name: 'Bereitstehende Wagen' }),
    ).toBeTruthy();
  },
);

it('öffnet die örtlichen Betriebe mit ihren tatsächlichen Lagerständen', () => {
  renderShell(freightPreview().home.state, null);
  fireEvent.click(screen.getByRole('button', { name: 'Streckenübersicht' }));
  fireEvent.click(screen.getByRole('button', { name: 'Bahnhof Falkenried' }));
  const details = within(screen.getByRole('region', { name: 'Details' }));
  expect(details.getByText('Gleise')).toBeTruthy();
  fireEvent.click(details.getByRole('tab', { name: 'Schotterwerk' }));
  expect(
    details
      .getByRole('tab', { name: 'Schotterwerk' })
      .getAttribute('aria-selected'),
  ).toBe('true');
  expect(details.getByLabelText('Fortschritt Brechen')).toBeTruthy();
});

it.each(['Westhafen', 'Lindenau'])(
  'zeigt in der Holzfahrt die laufenden Betriebe von %s',
  (name) => {
    renderShell(freightPreview().home.state, null);
    fireEvent.click(screen.getByRole('button', { name: 'Streckenübersicht' }));
    fireEvent.click(screen.getByRole('button', { name: 'Bahnhof ' + name }));
    const details = within(screen.getByRole('region', { name: 'Details' }));
    for (const title of ['Eingang', 'Verarbeitung', 'Ausgang'])
      expect(details.getByText(title, { selector: 'h5' })).toBeTruthy();
    expect(details.getAllByRole('progressbar').length).toBeGreaterThan(0);
  },
);

it('zeigt den echten Kohlevorrat des Hafens ohne automatische Auffüllung', () => {
  const { home, port } = freightPreview();
  const store = port.state.economy.industries.find((i) => i.id === 'k2')!
    .stores[0];
  store.amount = 128;
  renderShell(home.state, null);
  fireEvent.click(screen.getByRole('button', { name: 'Streckenübersicht' }));
  fireEvent.click(screen.getByRole('button', { name: 'Bahnhof Westhafen' }));
  const details = within(screen.getByRole('region', { name: 'Details' }));
  fireEvent.click(details.getByRole('tab', { name: /Kohleverladung/ }));
  expect(details.getByText(/128 t \/ 270 t/)).toBeTruthy();
  expect(details.queryByText('Bansen auffüllen')).toBeNull();
});
