import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';
import { PFW_GEOMETRY as G } from '../../src/shared/pfw-geometry';
afterEach(cleanup);
it('shows the horse wagon in the catalogue with its portrait', () => {
  renderShell();
  fireEvent.click(screen.getByRole('button', { name: 'Menü' }));
  fireEvent.click(screen.getByRole('button', { name: 'Fahrzeugkatalog' }));
  const scope = within(screen.getByRole('dialog', { name: 'Fahrzeugkatalog' }));
  fireEvent.click(scope.getByRole('tab', { name: 'Wagen · Güter' }));
  const buttons = scope.getAllByRole('button', { name: /Gnfwl/ });
  expect(buttons).toHaveLength(1);
  fireEvent.click(buttons[0]);
  expect(
    scope.getByRole('img', { name: 'Seitenansicht: ' + G.model }),
  ).toBeTruthy();
});
