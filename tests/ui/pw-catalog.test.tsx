import { expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';

it('zeigt den Pwg im Katalog mit gemeinsamem Portrait, Einsatzdaten und Kosten', () => {
  renderShell();
  fireEvent.click(screen.getByRole('button', { name: 'Menü' }));
  fireEvent.click(screen.getByRole('button', { name: 'Fahrzeugkatalog' }));
  const scope = within(screen.getByRole('dialog', { name: 'Fahrzeugkatalog' }));
  fireEvent.change(scope.getByLabelText('Bauart suchen'), {
    target: { value: 'Pwg' },
  });
  const detail = scope.getByRole('article', { name: 'Pwg' });
  expect(
    within(detail).getByRole('img', {
      name: 'Seitenansicht: Pwg · zweiachsiger Gepäckwagen',
    }),
  ).toBeTruthy();
  for (const text of [
    '8,5 m',
    '10,8 t',
    '4 t',
    'Kaufpreis',
    'Durchgangs',
    'direkt hinter der Lok',
  ])
    expect(detail.textContent).toContain(text);
});
