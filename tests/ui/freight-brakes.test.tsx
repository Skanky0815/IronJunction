import { expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { createWorld } from '../../src/simulation/world';
import { requestFreight } from '../../src/simulation/freight';
import { renderShell } from './harness';

it('zeigt das Bremsgewicht und die Streckenanforderung des tatsächlichen Übergabeverbands', () => {
  const s = createWorld();
  requestFreight(s);
  renderShell(s);
  fireEvent.click(screen.getByRole('button', { name: 'Fahrplan' }));
  const brakes = screen.getByRole('region', {
    name: 'Bremsprüfung des Übergabeverbands',
  });
  expect(within(brakes).getByText(/Bremsleistung ausreichend/)).toBeTruthy();
  expect(brakes.textContent).toContain('30 % erforderlich');
  expect(brakes.textContent).toContain('30 km/h');
  expect(brakes.textContent).toContain('t Bremsgewicht');
});
