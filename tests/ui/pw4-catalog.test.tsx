import { expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';
it('groups the corridor baggage coaches and changes portrait, price and service information', () => {
  renderShell();
  fireEvent.click(screen.getByRole('button', { name: 'Menü' }));
  fireEvent.click(screen.getByRole('button', { name: 'Fahrzeugkatalog' }));
  const scope = within(screen.getByRole('dialog', { name: 'Fahrzeugkatalog' }));
  fireEvent.click(scope.getByRole('tab', { name: 'Gepäckwagen' }));
  fireEvent.click(scope.getByRole('button', { name: /^Pw4ü/ }));
  const check = (mark: string, name: string) => {
    const detail = scope.getByRole('article', { name: mark });
    expect(
      within(detail).getByRole('img', {
        name: `Seitenansicht: ${name} Faltenbalg`,
      }),
    ).toBeTruthy();
    for (const text of ['18,59 m', '35.800 M', '10 t', '32,5 t'])
      expect(detail.textContent).toContain(text);
  };
  for (const [key, mark, name] of [
    ['sax241a', 'Pw4ü', 'Pw4ü Sa 07 mit'],
    ['sax241b', 'Pw4ü', 'Pw4ü Sa 18 mit'],
    ['pw4u', 'Pw4ü', 'Pw4ü mit'],
  ]) {
    fireEvent.change(scope.getByRole('combobox', { name: 'Bauart' }), {
      target: { value: key },
    });
    check(mark, name);
  }
  fireEvent.click(scope.getByRole('button', { name: /^Pw4 / }));
  check('Pw4', 'Pw4 ohne');
});
