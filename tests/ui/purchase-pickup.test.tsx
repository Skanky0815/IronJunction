import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { CashbookPanel } from '../../src/ui/ledger/CashbookDialog';
import { applyCommand } from '../../src/simulation/engine';
import { offers } from '../../src/simulation/procurement';
import { createWorld } from '../../src/simulation/world';
import { renderWithGame } from './harness';

const G = offers().find(
  (o) => o.kind === 'wagon' && o.label.startsWith('G · '),
)!.model;

function ordered() {
  const state = createWorld();
  applyCommand(state, { type: 'buyVehicle', model: G });
  renderWithGame((ctx) => <CashbookPanel ctx={ctx} />, state);
  fireEvent.click(screen.getByRole('tab', { name: 'Beschaffung' }));
  return screen.getByRole('region', { name: 'Bestellte Fahrzeuge' });
}

describe('Selbstabholung gekaufter Wagen', () => {
  it('switches a bought wagon between delivery and pickup in Lindenau', () => {
    let list = ordered();
    expect(list.textContent).toContain('Anlieferung mit der nächsten Übergabe');
    fireEvent.click(
      within(list).getByRole('button', { name: 'Selbst in Lindenau abholen' }),
    );
    list = screen.getByRole('region', { name: 'Bestellte Fahrzeuge' });
    expect(list.textContent).toContain('Abholbereit in Lindenau');
    fireEvent.click(
      within(list).getByRole('button', { name: 'Doch liefern lassen' }),
    );
    expect(
      screen.getByRole('region', { name: 'Bestellte Fahrzeuge' }).textContent,
    ).toContain('Anlieferung mit der nächsten Übergabe');
  });
});
