import { fireEvent, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { brokenEngine } from '../../src/test-levels/levels/lokschaden';
import { renderShell } from './harness';

it('nennt Schaden und Kosten und fordert die Abschlepplok an', () => {
  const game = renderShell(brokenEngine('boiler'));
  const alert = screen.getByRole('alert').textContent;
  expect(alert).toContain('Kessel beschädigt');
  expect(alert).toContain('Reparatur');
  fireEvent.change(screen.getByRole('combobox', { name: 'Abschlepplok aus' }), {
    target: { value: 'westhafen' },
  });
  fireEvent.click(
    screen.getByRole('button', { name: /Abschlepplok anfordern/ }),
  );
  expect(game.commands.at(-1)).toEqual({
    type: 'requestRescue',
    neighbourId: 'westhafen',
  });
  expect(game.latest.state.vehicles['leihlok-westhafen']).toBeTruthy();
  expect(
    screen.queryByRole('button', { name: /Abschlepplok anfordern/ }),
  ).toBeNull();
});
