import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';
import { IIC13_GEOMETRY as G } from '../../src/shared/iic13-geometry';
afterEach(cleanup);
it('shows the II c 13 as a variant of the G with portrait and price', () => {
  renderShell();
  fireEvent.click(screen.getByRole('button', { name: 'Menü' }));
  fireEvent.click(screen.getByRole('button', { name: 'Fahrzeugkatalog' }));
  const scope = within(screen.getByRole('dialog', { name: 'Fahrzeugkatalog' }));
  fireEvent.click(scope.getByRole('tab', { name: 'Güterwagen' }));
  const buttons = scope.getAllByRole('button', { name: /^G / });
  expect(buttons).toHaveLength(1);
  fireEvent.click(buttons[0]);
  fireEvent.change(scope.getByRole('combobox', { name: 'Bauart' }), {
    target: { value: 'iic13' },
  });
  const article = scope.getByRole('article');
  expect(article.textContent).toContain('6.900 M');
  expect(article.textContent).toContain('II c 13');
  expect(article.textContent).toContain('11,96 m (Annahme)');
  expect(scope.queryByRole('radio', { name: 'ohne Bremserhaus' })).toBeNull();
  expect(
    scope.getByRole('img', { name: 'Seitenansicht: ' + G.model }),
  ).toBeTruthy();
});
