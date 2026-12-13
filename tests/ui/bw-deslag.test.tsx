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
  start();
  run(15);
  fireEvent.click(
    screen.getByRole('button', { name: 'Entschlacken abbrechen' }),
  );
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

it('only offers smokebox treatment at the far end of track 4', () => {
  const s = atOutdoorStand('workshop');
  renderShell(s, 'lok-01');
  expect(screen.queryByRole('button', { name: /Entschlacken/ })).toBeNull();
  fireEvent.click(
    screen.getByRole('button', { name: /Rauchkammer · Wartung und Reparatur/ }),
  );
  expect(screen.getByText(/Rauchkammerwartung · noch 600 s/)).toBeTruthy();
});
