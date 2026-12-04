import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { scenarios } from '../helpers/scenarios';
import { applyCommand, tick } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { renderShell } from './harness';

describe('Übergaben', () => {
  it('opens from the header with one tab per neighbour station', () => {
    renderShell();
    fireEvent.click(screen.getByRole('button', { name: 'Übergaben' }));
    const dialog = screen.getByRole('dialog', { name: 'Übergaben' });
    expect(
      within(dialog)
        .getAllByRole('tab')
        .map((t) => t.textContent),
    ).toEqual(['Westhafen', 'Lindenau']);
    fireEvent.click(within(dialog).getByRole('tab', { name: 'Lindenau' }));
    const panel = screen.getByTestId('neighbour-lindenau');
    expect(panel.textContent).toContain('In Lindenau stehen keine Fahrzeuge.');
    const goods = within(panel).getByRole('list', { name: 'Ware in Lindenau' });
    expect(goods.textContent).toMatch(/Rundholz für Sägewerk/);
  });

  it('leaves the transfer train under way out of the station stock', () => {
    const game = renderShell();
    game.send({ type: 'requestFreight' });
    const train = game.latest.state.consists.find((c) => c.id === 'uebergabe')!;
    game.select({ kind: 'vehicle', id: train.vehicleIds[1] });
    fireEvent.click(screen.getByRole('button', { name: 'Übergaben' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Lindenau' }));
    expect(screen.getByTestId('neighbour-lindenau').textContent).toContain(
      'In Lindenau stehen keine Fahrzeuge.',
    );
  });
});

describe('Bestand im Nachbarbahnhof', () => {
  it('lists wagons parked at the neighbour outside any service', () => {
    const state = scenarios.t3BeforeWagonsOnGl2();
    const parked = state.consists.find((c) =>
      c.vehicleIds.includes('wagen-04'),
    )!;
    Object.assign(parked, {
      offstage: 'east',
      path: [{ edgeId: 'approachEast', direction: -1 }],
      head: 60,
    });
    renderShell(state);
    fireEvent.click(screen.getByRole('button', { name: 'Übergaben' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Lindenau' }));
    const table = screen.getByRole('table', { name: 'Fahrzeuge in Lindenau' });
    expect(within(table).getAllByRole('row')).toHaveLength(4);
    expect(table.textContent).toContain('G 41204');
  });
});

describe('Übergabe im Lokinspektor', () => {
  it('orders a light engine run to Westhafen, shows it and can cancel it', () => {
    const game = renderShell();
    const section = () => screen.getByRole('region', { name: 'Übergabe' });
    fireEvent.click(
      within(section()).getByRole('button', {
        name: 'Übergabe nach Westhafen',
      }),
    );
    expect(game.commands.at(-1)).toMatchObject({
      type: 'departTransfer',
      neighbourId: 'westhafen',
    });
    expect(within(section()).getByRole('status').textContent).toMatch(
      /^Lz \d+ nach Westhafen angemeldet/,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Übergaben' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Westhafen' }));
    expect(
      screen.getByRole('region', { name: 'Eigene Übergaben' }).textContent,
    ).toContain('angemeldet');
    fireEvent.click(
      screen.getByRole('button', { name: 'Übergaben schließen' }),
    );
    fireEvent.click(
      within(section()).getByRole('button', { name: 'Übergabe abmelden' }),
    );
    expect(game.latest.state.transfers.trips).toHaveLength(0);
  });

  it('explains why wagons with open work cannot leave', () => {
    renderShell(scenarios.t3WithOpenWagonsAtGravelWorks());
    const button = within(
      screen.getByRole('region', { name: 'Übergabe' }),
    ).getByRole('button', {
      name: 'Übergabe nach Lindenau',
    }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(button.title).toContain('Wagenaufträge zuerst abschließen');
  });
});

describe('Rückfahrt anmelden', () => {
  it('offers the arrived engine a return and shows it coming back', () => {
    const state = createWorld();
    applyCommand(state, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(state, {
      type: 'departTransfer',
      consistId: 'c1',
      neighbourId: 'westhafen',
    });
    for (
      let i = 0;
      i < 80000 && state.transfers.trips[0].phase !== 'arrived';
      i++
    )
      tick(state);
    const game = renderShell(state);
    fireEvent.click(screen.getByRole('button', { name: 'Übergaben' }));
    const trips = screen.getByRole('region', { name: 'Eigene Übergaben' });
    expect(trips.textContent).toContain('in Westhafen angekommen');
    fireEvent.click(
      within(trips).getByRole('button', {
        name: 'Rückfahrt nach Falkenried anmelden · Lz',
      }),
    );
    expect(game.commands.at(-1)).toMatchObject({
      type: 'returnTransfer',
      wagonIds: [],
    });
    expect(
      screen.getByRole('region', { name: 'Eigene Übergaben' }).textContent,
    ).toMatch(/Lz \d+ kommt aus Westhafen/);
  });
});
