import { fireEvent, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { renderShell } from './harness';
import { atOutdoorStand } from '../../src/test-levels/levels/e2e-bw-wartung';

it('keeps slag on cancellation and clears it independently of repairs', () => {
  const s = atOutdoorStand('pit');
  s.paused = false;
  const { run, latest } = renderShell(s, 'lok-01');
  const start = () =>
    fireEvent.click(
      screen.getByRole('button', { name: 'Entschlacken · 60 s' }),
    );
  const gauge = screen.getByRole('meter', {
    name: 'Schlacke',
  }) as HTMLMeterElement;
  const initial = gauge.value;
  start();
  run(15);
  expect(gauge.value).toBeCloseTo(initial * 0.75);
  expect(screen.queryByText(/Entschlacken · noch/)).toBeNull();
  fireEvent.click(
    screen.getByRole('button', { name: 'Entschlacken abbrechen' }),
  );
  expect(gauge.value).toBe(initial);
  expect(latest.state.vehicles['lok-01'].slagKg).toBe(12.5);
  expect(
    latest.state.events.some((e) => e.radio?.line?.id === 'service-deslag'),
  ).toBe(false);
  start();
  run(61);
  expect(latest.state.vehicles['lok-01']).toMatchObject({
    slagKg: 0,
    condition: 65,
  });
  expect(
    screen.queryByRole('button', { name: 'Entschlacken · 60 s' }),
  ).toBeNull();
});

it('starts smokebox cleaning from the destination without a separate start button', () => {
  const s = atOutdoorStand('workshop');
  s.paused = false;
  const game = renderShell(s, 'lok-01');
  expect(
    screen.queryByRole('button', { name: /Reparatur|Reparieren/ }),
  ).toBeNull();
  expect(screen.queryByRole('button', { name: /Entschlacken/ })).toBeNull();
  expect(
    screen.queryByRole('button', { name: /Rauchkammer reinigen/ }),
  ).toBeNull();
  game.send({
    type: 'driveToWorkshop',
    vehicleId: 'lok-01',
    edgeId: 'smokebox',
  });
  expect(screen.getByText('Reinigung läuft')).toBeTruthy();
  expect(screen.queryByText(/noch .* s/)).toBeNull();
  game.run(15);
  fireEvent.click(screen.getByRole('button', { name: 'Reinigung abbrechen' }));
  expect(game.latest.state.vehicles['lok-01'].smokeboxKg).toBe(2.5);
  expect(
    screen.queryByRole('button', { name: /Rauchkammer reinigen/ }),
  ).toBeNull();
});
