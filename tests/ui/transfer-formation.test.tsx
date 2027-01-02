import { wagonClass } from '../../src/simulation/wagon-classes';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import { describe, expect, it } from 'vitest';
import { openTransfer } from '../../src/ui/transfers/open-transfer';
import { startRegion } from '../../src/simulation/region-start';
import { act, fireEvent, screen, within } from '@testing-library/react';
import { formationReviewState } from '../../src/test-levels/levels/zugbildung';
import { renderShell } from './harness';

function review(state = formationReviewState()) {
  const game = renderShell(state);
  fireEvent.click(screen.getByRole('button', { name: 'Übergabe vorbereiten' }));
  fireEvent.click(screen.getByRole('radio', { name: 'Lindenau' }));
  return game;
}

describe('Zugbildungsprüfung im Übergabefenster', () => {
  it('zeigt Verstöße und Kosten vor jeder Zustimmung und kann kostenlos abbrechen', () => {
    const game = review();
    const panel = screen.getByRole('group', { name: 'Zugbildungsprüfung' });
    expect(within(panel).getByLabelText('Außenstrecke').textContent).toContain(
      'Nach Hin- und Rückfahrt voraussichtlich',
    );
    expect(panel.textContent).toContain('Pwg unmittelbar hinter Lok');
    expect(
      within(panel).getByRole('button', {
        name: 'Übergabe trotz Verstößen starten (−100 M)',
      }),
    ).toBeDefined();
    expect(game.latest.state.transfers.trips).toHaveLength(0);
    fireEvent.click(within(panel).getByRole('button', { name: 'Abbrechen' }));
    expect(game.latest.state.ledger.totals.Strafen).toBe(0);
    expect(game.latest.state.transfers.trips).toHaveLength(0);
  });

  it('aktualisiert Bremsgewicht mit der Bremserbesetzung und speichert die Zustimmung', () => {
    const game = review();
    const boxes = screen.getAllByRole('checkbox', {
      name: /Bremser auf/,
    }) as HTMLInputElement[];
    const portraits = screen.getByRole('group', { name: 'Fahrzeuge ab Lok' });
    expect(within(portraits).getAllByRole('checkbox')).toEqual(boxes);
    expect(screen.queryByText('Handbremsen besetzen')).toBeNull();
    expect(boxes.every((box) => !box.checked)).toBe(true);
    expect(screen.getByText('0 Bremser eingeteilt')).toBeDefined();
    fireEvent.click(boxes[0]);
    const panel = screen.getByRole('group', { name: 'Zugbildungsprüfung' });
    expect(panel.textContent).toContain('1 Bremser eingeteilt');
    expect(
      within(panel).getByRole('button', {
        name: 'Übergabe trotz Verstößen starten (−105 M)',
      }),
    ).toBeDefined();
    fireEvent.click(
      within(panel).getByRole('button', {
        name: 'Übergabe trotz Verstößen starten (−105 M)',
      }),
    );
    expect(game.latest.state.transfers.trips[0].formation).toMatchObject({
      brakemen: ['wagen-04'],
      crewCost: 5,
      acceptViolations: true,
      settled: false,
    });
    expect(game.latest.state.ledger.totals.Strafen).toBe(0);
  });

  it('öffnet die erklärten Regeln direkt und lässt Korrigieren ohne Anmeldung zu', () => {
    const game = review();
    fireEvent.click(
      screen.getByRole('button', { name: 'Zugbildungsregeln im Handbuch' }),
    );
    const section = document.getElementById('zugbildung') as HTMLDetailsElement;
    expect(section.open).toBe(true);
    expect(section.textContent).toContain('100 t Zugmasse');
    expect(game.latest.state.transfers.trips).toHaveLength(0);
  });
});

it('teilt dem Kühlwagen Nm einen Bremser zu und nimmt ihn wieder ab', () => {
  const state = formationReviewState();
  const id = 'wagen-04';
  state.vehicles[id] = wagonVehicle(wagonClass('Nm · Kühlwagen')!, {
    id,
    number: 'Nm 18713',
    owner: state.vehicles[id].owner,
  });
  review(state);
  const choice = screen.getByRole('checkbox', { name: /Bremser auf Nm 18713/ });
  const card = choice.closest('.transfer-portrait')!;
  expect(card.textContent).toContain('Nm 18713');
  expect(card.textContent).toContain('Bremser · 10 t');
  expect((choice as HTMLInputElement).checked).toBe(false);
  fireEvent.click(choice);
  expect(screen.getByText('1 Bremser eingeteilt')).toBeDefined();
  fireEvent.click(choice);
  expect(screen.getByText('0 Bremser eingeteilt')).toBeDefined();
});

it('besetzt in Westhafen auch den letzten Wagen einer langen Übergabe direkt auf der Karte', () => {
  const state = startRegion('westhafen');
  const loco = 'gueter-t16';
  const train = state.consists.find((c) => c.vehicleIds.includes(loco))!;
  for (let i = 1; i <= 8; i++) {
    const id = 'nm-' + i;
    state.vehicles[id] = wagonVehicle(wagonClass('Nm · Kühlwagen')!, {
      id,
      number: 'Nm ' + i,
      owner: state.vehicles[loco].owner,
    });
    train.vehicleIds.push(id);
  }
  const game = renderShell(state);
  act(() => openTransfer(game.latest.ctx!, loco));
  const cards = within(screen.getByRole('group', { name: 'Fahrzeuge ab Lok' }));
  expect(cards.getAllByRole('checkbox')).toHaveLength(8);
  const last = cards.getByRole('checkbox', {
    name: 'Bremser auf Nm 8',
  }) as HTMLInputElement;
  fireEvent.click(last);
  expect(last.checked).toBe(true);
  expect(screen.getByText('1 Bremser eingeteilt')).toBeDefined();
  fireEvent.click(last);
  expect(screen.getByText('0 Bremser eingeteilt')).toBeDefined();
});
