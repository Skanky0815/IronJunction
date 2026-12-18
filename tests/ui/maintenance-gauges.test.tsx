import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { maintenanceExample } from '../../src/test-levels/levels/lokwartung';
import { renderShell } from './harness';

function gauge(name: RegExp) {
  return screen.getByRole('meter', { name }) as HTMLMeterElement;
}

it('shows both residues independently of the maintenance interval', () => {
  const state = maintenanceExample('near');
  state.vehicles['lok-01'].slagKg = 0.25;
  state.vehicles['lok-01'].smokeboxKg = 0;
  renderShell(state);
  expect(gauge(/Schlacke/).getAttribute('aria-valuetext')).toContain('250 g');
  expect(gauge(/Rauchkammer/).value).toBe(0);
  expect(screen.getAllByText('Kein Grenzwert')).toHaveLength(2);
  expect(screen.getByTestId('workshop-info').textContent).toContain(
    'oder 1 km',
  );
});

it.each(['pit', 'smokebox'] as const)(
  'drains only the active gauge at %s',
  (phase) => {
    const state = maintenanceExample(phase);
    state.paused = false;
    const half = state.consists[0].service!.remaining / 2;
    const game = renderShell(state);
    const active = phase === 'pit' ? /Schlacke/ : /Rauchkammer/;
    const other = phase === 'pit' ? /Rauchkammer/ : /Schlacke/;
    const initial = gauge(active).value;
    const unchanged = gauge(other).value;
    expect(initial).toBeGreaterThan(0);
    game.run(half);
    expect(gauge(active).value).toBeCloseTo(initial / 2);
    expect(gauge(other).value).toBe(unchanged);
    game.run(half + 1);
    expect(gauge(active).value).toBe(0);
    expect(gauge(other).value).toBe(unchanged);
    expect(screen.getByTestId('workshop-info').textContent).toContain(
      'Wartung fällig',
    );
  },
);

it('offers only repair and maintenance in the shed', () => {
  renderShell(maintenanceExample('shed'));
  expect(
    screen.getByRole('button', { name: /Wartung und Reparatur/ }),
  ).toBeTruthy();
  expect(
    screen.queryByRole('button', { name: /Rauchkammer reinigen/ }),
  ).toBeNull();
});
