import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { scenarios } from '../helpers/scenarios';
import { renderShell } from './harness';

describe('Wasser wird gebucht', () => {
  it('shows maintenance and workshop state, books water and lowers the cash in the header', () => {
    const game = renderShell(scenarios.t3AtBwWaterCrane());
    fireEvent.click(screen.getByText('Lokdienst · Reparatur und Versorgung'));
    const info = screen.getByTestId('workshop-info').textContent;
    expect(info).toMatch(/Nächste Wartung in [0-9,]+ h Fahrt oder [0-9,]+ km/);
    expect(info).toContain('Werkstatt: 0 von 2 Plätzen belegt');
    fireEvent.click(
      screen.getByRole('button', { name: 'Wasser fassen · 45 s' }),
    );
    expect(game.latest.state.ledger.balance).toBeLessThan(25000);
    const cash = screen.getByRole('button', {
      name: /^Kassenbuch · Kassenbestand/,
    });
    expect(cash.textContent).not.toBe('Kasse 25.000 M');
    fireEvent.click(cash);
    const dialog = screen.getByRole('dialog', { name: 'Kassenbuch' });
    const journal = within(dialog).getByRole('table', { name: 'Buchungen' });
    const first = within(journal).getAllByRole('row')[1].textContent;
    expect(first).toContain('Wasser');
    expect(first).toContain('K.P.E.V. T 3');
  });
});
