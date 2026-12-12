import { expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';
it('groups both baggage coaches and changes portrait, price and service information', () => {
  renderShell();
  fireEvent.click(screen.getByRole('button', { name: 'Menü' }));
  fireEvent.click(screen.getByRole('button', { name: 'Fahrzeugkatalog' }));
  const scope = within(screen.getByRole('dialog', { name: 'Fahrzeugkatalog' }));
  fireEvent.click(scope.getByRole('tab', { name: 'Wagen · Person' }));
  fireEvent.click(
    scope.getByRole('button', { name: /Vierachsige Gepäckwagen/ }),
  );
  for (const [key, mark, name] of [
    ['pw4u', 'Pw4ü', 'Pw4ü mit'],
    ['pw4', 'Pw4', 'Pw4 ohne'],
  ]) {
    fireEvent.change(scope.getByRole('combobox', { name: 'Bauart' }), {
      target: { value: key },
    });
    const detail = scope.getByRole('article', { name: mark });
    expect(
      within(detail).getByRole('img', {
        name: `Seitenansicht: ${name} Faltenbalg`,
      }),
    ).toBeTruthy();
    for (const text of ['18,59 m', '35.800 M', '10 t', '32,5 t'])
      expect(detail.textContent).toContain(text);
  }
});
