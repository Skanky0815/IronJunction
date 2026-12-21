import { fireEvent, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { kleinwalde } from '../../src/simulation/kleinwalde';
import { westhafen } from '../../src/simulation/westhafen';
import { createGame } from '../../src/simulation/fixed-timetable';
import { createWorld } from '../../src/simulation/world';
import { renderShell } from './harness';

function navigation() {
  return within(screen.getByRole('navigation', { name: 'Hauptnavigation' }));
}

it.each([createWorld, westhafen])(
  'zeigt die gemeinsame Betriebsnavigation',
  (start) => {
    renderShell(start());
    const nav = navigation();
    for (const name of [
      'Fahrplan',
      'Aufträge',
      'Streckenübersicht',
      'Betriebe',
      /^Kassenbuch/,
    ])
      expect(nav.getByRole('button', { name })).toBeTruthy();
  },
);

it('fasst die beiden Fahrtrichtungen eines Nachbarn zusammen', () => {
  renderShell(westhafen());
  fireEvent.click(
    navigation().getByRole('button', { name: 'Streckenübersicht' }),
  );
  const map = within(screen.getByRole('dialog', { name: 'Streckenübersicht' }));
  expect(map.getByText('Westhafen')).toBeTruthy();
  for (const name of ['Bahnhof Großstadt', 'Bahnhof Falkenried'])
    fireEvent.click(map.getByRole('button', { name }));
});

it('verwendet das Angebot des Levels auch bei geändertem Stationsnamen und Kennung', () => {
  const state = kleinwalde();
  Object.assign(state.network.stations![0], {
    id: 'andere',
    name: 'Anderer Bahnhof',
  });
  renderShell(state);
  expect(navigation().getAllByRole('button')).toHaveLength(2);
  fireEvent.click(navigation().getByRole('button', { name: 'Betriebe' }));
  expect(
    screen.getByRole('tab', { name: /Laderampe/, selected: true }),
  ).toBeTruthy();
});

it.each([createGame, westhafen, kleinwalde])(
  'zeigt den Tagesfahrplan des Levels im gemeinsamen Zugmeldebuch',
  (start) => {
    const state = start();
    renderShell(state);
    fireEvent.click(navigation().getByRole('button', { name: 'Fahrplan' }));
    const log = within(screen.getByRole('region', { name: 'Zugmeldebuch' }));
    const table = log.getByRole('table', {
      name: 'Fahrplan ' + state.network.stations![0].name,
    });
    expect(within(table).getAllByRole('row').length).toBeGreaterThan(1);
  },
);

it('zeigt den Lieferweg im Westhafener Fahrzeugkatalog', () => {
  renderShell(westhafen());
  fireEvent.click(navigation().getByRole('button', { name: /^Kassenbuch/ }));
  fireEvent.click(screen.getByRole('tab', { name: 'Beschaffung' }));
  expect(screen.getByText(/Dg aus Falkenried .*auf G5/)).toBeTruthy();
  fireEvent.click(screen.getByRole('tab', { name: 'Kohle' }));
  expect(screen.getByText(/Kohleverladung · K2\/K3/)).toBeTruthy();
  expect(screen.queryByText(/Zeche Lindenau/)).toBeNull();
});
