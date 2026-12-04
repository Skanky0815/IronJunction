import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { scenarios } from '../helpers/scenarios';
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
