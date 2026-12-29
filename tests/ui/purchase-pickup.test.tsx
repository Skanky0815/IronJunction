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

describe('Gekaufte Fahrzeuge in der Beschaffung', () => {
  it('nennt den Standort und überlässt den Weg der Übergabe', () => {
    const list = ordered();
    expect(list.textContent).toContain('Steht in Lindenau');
    expect(list.textContent).toContain('eigenen Übergabe');
    expect(within(list).queryByRole('button')).toBeNull();
  });
});
