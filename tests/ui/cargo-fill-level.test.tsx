import { expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { cargoDoorState } from '../../src/test-levels/kit-cargo-doors';
import { renderShell } from './harness';

it.each([0, 1])(
  'zeigt beim Laden oder Entladen den echten Wageninhalt (%s)',
  (index) => {
    const state = cargoDoorState();
    state.paused = false;
    const order = state.orders[index];
    const vehicle = state.vehicles[order.vehicleId];
    const game = renderShell(state, vehicle.id);
    const bar = screen.getByRole('progressbar', {
      name: `Füllstand ${vehicle.number}`,
    }) as HTMLProgressElement;
    const before = bar.value;
    expect(bar.max).toBe(vehicle.capacity);
    expect(before).toBe(vehicle.load);
    game.run(3);
    const current = game.latest.state.vehicles[vehicle.id];
    expect(bar.value).toBe(current.load);
    if (order.operation === 'load') expect(bar.value).toBeGreaterThan(before);
    else expect(bar.value).toBeLessThan(before);
    expect(bar.max).toBe(vehicle.capacity);
  },
);

it.each([0, 0.5])(
  'zeigt nach Auftragsende den tatsächlichen Restfüllstand %s',
  (fill) => {
    const state = cargoDoorState();
    const order = state.orders[1];
    const vehicle = state.vehicles[order.vehicleId];
    vehicle.load = vehicle.capacity * fill;
    order.phase = 'ready';
    order.remaining = 0;
    renderShell(state, vehicle.id);
    const bar = screen.getByRole('progressbar', {
      name: `Füllstand ${vehicle.number}`,
    }) as HTMLProgressElement;
    expect(bar.position).toBe(fill);
    const panel = screen.getByRole('region', {
      name: 'Wagenaufträge im Verband',
    });
    expect(panel.textContent).toContain(
      `${vehicle.load.toFixed(1)} / ${vehicle.capacity} t`,
    );
  },
);

it('verwendet im Auftragsdialog denselben Füllstand für einen vollen Wagen', () => {
  const state = cargoDoorState();
  const order = state.orders[1];
  const vehicle = state.vehicles[order.vehicleId];
  vehicle.load = vehicle.capacity;
  order.remaining = order.duration;
  renderShell(state, vehicle.id);
  fireEvent.click(screen.getByRole('button', { name: 'Aufträge' }));
  fireEvent.click(screen.getByRole('tab', { name: 'Wagen' }));
  const panel = screen.getByRole('dialog');
  const bar = within(panel).getByRole('progressbar', {
    name: `Füllstand ${vehicle.number}`,
  }) as HTMLProgressElement;
  expect(bar.position).toBe(1);
});
