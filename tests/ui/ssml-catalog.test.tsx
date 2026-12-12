import { expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';
import { SSML_GEOMETRY } from '../../src/shared/ssml-geometry';
it('shows the SSml with its real portrait, accepted length and purchasing price', () => {
  renderShell();
  fireEvent.click(screen.getByRole('button', { name: 'Menü' }));
  fireEvent.click(screen.getByRole('button', { name: 'Fahrzeugkatalog' }));
  const scope = within(screen.getByRole('dialog', { name: 'Fahrzeugkatalog' }));
  fireEvent.click(scope.getByRole('tab', { name: 'Wagen · Güter' }));
  fireEvent.click(scope.getByRole('button', { name: /SSml/ }));
  expect(scope.getByRole('article').textContent).toContain('9.600 M');
  expect(scope.getByRole('article').textContent).toContain('17,1');
  expect(
    scope.getByRole('img', { name: 'Seitenansicht: ' + SSML_GEOMETRY.model }),
  ).toBeTruthy();
});
