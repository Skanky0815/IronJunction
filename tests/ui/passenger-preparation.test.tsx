import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderShell } from './harness';
import { preparedPassenger } from '../helpers/passenger-preparation';
import { startRegion } from '../../src/simulation/region-start';

afterEach(cleanup);
const button = () =>
  screen.getByRole('button', { name: 'Bereit für den Dienst' });
it('erklärt bei der Zuglok, welche Wagen noch fehlen', () => {
  const s = startRegion('westhafen');
  s.interlockingMode = 'automatic';
  renderShell(s, 'reise-805');
  expect(button().hasAttribute('disabled')).toBe(true);
  expect(screen.getByText(/7 Wagen auf R3 ankuppeln/)).toBeTruthy();
});
it('meldet den bereitgestellten P 803 am Fahrzeug zum Dienst', () => {
  const { s, c } = preparedPassenger(803);
  const { latest } = renderShell(s, c.id);
  fireEvent.click(button());
  expect(latest.state.scheduledRuns!.find((r) => r.number === 803)?.phase).toBe(
    'boarding',
  );
  expect(
    screen.queryByRole('button', { name: 'Bereit für den Dienst' }),
  ).toBeNull();
});

it('erklärt in Kleinwalde die Abstellung vor der Freigabe zur Rückfahrt', () => {
  const s = startRegion('kleinwalde');
  const r = s.scheduledRuns!.find((t) => t.number === 1406)!;
  const c = s.consists.find((x) => x.id === r.consistId)!;
  delete c.offstage;
  c.path = [{ edgeId: 'platform', direction: 1 }];
  c.head = 136;
  c.movementMode = 'shunt';
  r.phase = 'preparing';
  renderShell(s, c.id);
  expect(screen.getByText(/Güterwagen abstellen und abkuppeln/)).toBeTruthy();
  expect(button().hasAttribute('disabled')).toBe(true);
});
