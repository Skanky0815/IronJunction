import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { level } from '../../src/test-levels/levels/beladen-ab-lager';
import { startRegion } from '../../src/simulation/region-start';
import { renderShell } from './harness';

const picker = () => screen.getByRole('combobox', { name: /^Beladen bei …/ });

describe('Beladen bei …', () => {
  it.each([
    ['westhafen', 'wagen-01', 'Kohle', 'k2', 15],
    ['kleinwalde', 'wagen-05', 'Getreidesäcke', 'kwRamp', 8],
  ] as const)(
    'vergibt in %s den ersten Auftrag erst auf Wunsch',
    (station, vehicleId, commodity, from, amount) => {
      const s = startRegion(station);
      const { latest } = renderShell(s, vehicleId);
      expect(s.vehicles[vehicleId].orderId).toBeNull();
      fireEvent.click(picker());
      const [option] = within(screen.getByRole('listbox')).getAllByRole(
        'option',
        { name: station === 'westhafen' ? /Kohle.*Ladehof/ : /Getreidesäcke/ },
      );
      fireEvent.click(option);
      fireEvent.click(screen.getByRole('button', { name: 'Auftrag zuweisen' }));
      expect(
        latest.state.orders.find((o) => o.vehicleId === vehicleId),
      ).toMatchObject({ from, commodity, operation: 'load', amount });
      fireEvent.click(screen.getByRole('button', { name: 'Zuweisung lösen' }));
      expect(latest.state.vehicles[vehicleId].orderId).toBeNull();
      expect(picker().textContent).toBe('Betrieb und Abnehmer wählen');
    },
  );

  it('weist den Wagen mit Fracht-Icon in der Liste erst nach Bestätigung zu', () => {
    const { commands, latest } = renderShell(level.build(), 'kauf-1');
    const confirm = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Auftrag zuweisen',
    });
    expect(confirm.disabled).toBe(true);
    fireEvent.click(picker());
    const option = within(screen.getByRole('listbox')).getByRole('option', {
      name: /Westhafen/,
    });
    expect(option.textContent).toBe(
      'Sägewerk · SchnittholzLager 2 t → Westhafen',
    );
    expect(option.querySelector('.commodity-icon')).not.toBeNull();
    fireEvent.click(option);
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(picker().querySelector('.commodity-icon')).not.toBeNull();
    expect(commands).toHaveLength(0);
    fireEvent.click(confirm);
    expect(
      latest.state.orders.find((o) => o.vehicleId === 'kauf-1'),
    ).toMatchObject({ from: 'saw', to: 'westhafen', commodity: 'Schnittholz' });
    expect(screen.queryByRole('combobox', { name: /^Beladen/ })).toBeNull();
  });

  it('lässt sich mit der Tastatur bedienen', () => {
    renderShell(level.build(), 'kauf-1');
    const key = (name: string) => fireEvent.keyDown(picker(), { key: name });
    key('ArrowDown');
    expect(picker().getAttribute('aria-expanded')).toBe('true');
    key('Escape');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(picker().textContent).toBe('Betrieb und Abnehmer wählen');
    key('Enter');
    key('Enter');
    expect(picker().textContent).toContain('Schnittholz');
  });
});

describe('Beladung abschließen', () => {
  it('gibt den teilbeladenen Wagen frei', () => {
    const s = level.build();
    const { send, run, latest } = renderShell(s, 'kauf-1');
    send({
      type: 'assignWagonSource',
      vehicleId: 'kauf-1',
      from: 'saw',
      to: 'westhafen',
      commodity: 'Schnittholz',
    });
    expect(
      screen.queryByRole('button', { name: 'Beladung abschließen' }),
    ).toBeNull();
    send({
      type: 'cargo',
      consistId: s.consists.find((c) => c.vehicleIds.includes('kauf-1'))!.id,
    });
    run(400);
    fireEvent.click(
      screen.getByRole('button', { name: 'Beladung abschließen' }),
    );
    const order = latest.state.orders.find((o) => o.vehicleId === 'kauf-1')!;
    expect(order.phase).toBe('ready');
    expect(order.amount).toBeCloseTo(latest.state.vehicles['kauf-1'].load);
  });
});
