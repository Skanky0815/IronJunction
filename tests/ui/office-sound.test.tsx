import { fireEvent, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { renderShell } from './harness';
import { playSound } from '../../src/ui/sound/sound-engine';

vi.mock('../../src/ui/sound/sound-engine', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../src/ui/sound/sound-engine')>()),
  playSound: vi.fn(),
}));

it('unterscheidet Aufschlagen und Umblättern und bleibt beim Schließen still', () => {
  renderShell();
  const cash = screen.getByRole('button', {
    name: /^Kassenbuch · Kassenbestand/,
  });
  fireEvent.click(cash);
  const tab = screen.getByRole('tab', { name: 'Übersicht' });
  fireEvent.click(tab);
  fireEvent.click(tab);
  fireEvent.click(screen.getByRole('button', { name: 'Kassenbuch schließen' }));
  expect(
    vi
      .mocked(playSound)
      .mock.calls.filter(([name]) => name === 'ledger' || name === 'page'),
  ).toEqual([['ledger'], ['page']]);
});
