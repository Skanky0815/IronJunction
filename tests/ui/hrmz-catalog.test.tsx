import { expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';
it('offers both complete Drehschemel pairs in one goods family with the actual portraits and prices', () => {
  renderShell();
  fireEvent.click(screen.getByRole('button', { name: 'Menü' }));
  fireEvent.click(screen.getByRole('button', { name: 'Fahrzeugkatalog' }));
  const scope = within(screen.getByRole('dialog', { name: 'Fahrzeugkatalog' }));
  fireEvent.click(scope.getByRole('tab', { name: 'Güterwagen' }));
  fireEvent.click(scope.getByRole('button', { name: /^HH/ }));
  fireEvent.change(scope.getByRole('combobox', { name: 'Bauart' }), {
    target: { value: 'hh' },
  });
  for (const [key, price, length, suffix] of [
    ['hh', '10.500 M', '18,6 m', ''],
    ['hhcab', '10.700 M', '19,33 m', ' mit Bremserhaus'],
  ]) {
    fireEvent.click(
      scope.getByRole('radio', {
        name: key === 'hh' ? 'ohne Bremserhaus' : 'mit Bremserhaus',
      }),
    );
    const detail = scope.getByRole('article', { name: 'HH' });
    expect(detail.textContent).toContain(price);
    expect(detail.textContent).toContain(length);
    expect(detail.textContent).toContain('30 t');
    expect(
      within(detail).getByRole('img', {
        name: `Seitenansicht: HH · Drehschemelpaar${suffix}`,
      }),
    ).toBeTruthy();
  }
  fireEvent.change(scope.getByRole('combobox', { name: 'Bauart' }), {
    target: { value: 'bay339' },
  });
  for (const label of ['ohne Bremserhaus', 'mit Bremserhaus']) {
    fireEvent.click(scope.getByRole('radio', { name: label }));
    const detail = scope.getByRole('article', {
      name: 'HH',
    });
    expect(detail.textContent).toContain('Hrz');
    expect(detail.textContent).toContain('Blatt 339');
    expect(detail.textContent).toContain('20 t');
    expect(detail.textContent).toContain(
      label.startsWith('mit') ? '7.600 M' : '7.000 M',
    );
    expect(
      within(detail).getByRole('img', {
        name: /Seitenansicht: Hrz · Blatt 339/,
      }),
    ).toBeTruthy();
  }
});
