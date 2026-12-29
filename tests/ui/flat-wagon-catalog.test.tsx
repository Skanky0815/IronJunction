import { expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';
import { FLAT_WAGON_VARIANTS } from '../../src/shared/flat-wagon-variants';
it('shows both Prussian variants together with their own prices and actual portraits', () => {
  renderShell();
  fireEvent.click(screen.getByRole('button', { name: 'Menü' }));
  fireEvent.click(screen.getByRole('button', { name: 'Fahrzeugkatalog' }));
  const scope = within(screen.getByRole('dialog', { name: 'Fahrzeugkatalog' }));
  fireEvent.click(scope.getByRole('tab', { name: 'Güterwagen' }));
  fireEvent.click(scope.getByRole('button', { name: /^Sml Blatt/ }));
  fireEvent.change(scope.getByRole('combobox', { name: 'Bauart' }), {
    target: { value: 'smlpr' },
  });
  for (const [key, variant, price] of [
    ['smlpr', 'iid5', '5.200 M'],
    ['smlprcab', 'iid5-cab', '5.700 M'],
  ] as const) {
    fireEvent.click(
      scope.getByRole('radio', {
        name: key === 'smlpr' ? 'ohne Bremserhaus' : 'mit Bremserhaus',
      }),
    );
    expect(scope.getByRole('article').textContent).toContain(price);
    expect(
      scope.getByRole('img', {
        name: 'Seitenansicht: ' + FLAT_WAGON_VARIANTS[variant].model,
      }),
    ).toBeTruthy();
  }
});
