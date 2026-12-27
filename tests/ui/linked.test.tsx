import { fireEvent, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { LinkedInfo } from '../../src/shared/linked-protocol';
import { startLinkedStation } from '../../src/linked/start';
import { LinkedPanel } from '../../src/ui/linked/LinkedPanel';
import { renderShell, renderWithGame } from './harness';

const noWish = { resume: false, speed: null };
const info = (clock = {}): LinkedInfo => ({
  code: 'ABCDEF',
  station: 'westhafen',
  partner: 'falkenried',
  connection: 'online',
  message: '',
  clock: {
    tick: 0,
    running: true,
    paused: false,
    speed: 1,
    partnerJoined: true,
    partnerOnline: true,
    own: noWish,
    partner: noWish,
    ...clock,
  },
  offers: [
    {
      id: 'falkenried-1',
      label: 'Üb 45002',
      wagons: ['T 3 · 6101'],
      answered: false,
    },
  ],
  underway: [],
});

function panel(linked: LinkedInfo) {
  const answerLinked = vi.fn();
  const game = startLinkedStation('westhafen').state;
  const view = renderWithGame(
    (ctx) => <LinkedPanel ctx={{ ...ctx, linked, answerLinked }} />,
    game,
    null,
  );
  return { ...view, answerLinked };
}

it('nimmt einen angebotenen Zug an', () => {
  const { answerLinked } = panel(info());
  expect(screen.getByRole('status').textContent).toBe(
    'Verbunden mit Falkenried.',
  );
  fireEvent.click(screen.getByRole('button', { name: 'Annehmen' }));
  expect(answerLinked).toHaveBeenCalledWith({
    id: 'falkenried-1',
    answer: 'accept',
  });
});

it('zeigt den fehlenden Mitspieler und stimmt Vorschlägen zu', () => {
  const { commands } = panel(
    info({ paused: true, partner: { resume: true, speed: 4 } }),
  );
  fireEvent.click(screen.getByRole('button', { name: 'Fortsetzen zustimmen' }));
  fireEvent.click(screen.getByRole('button', { name: 'Tempo 4× zustimmen' }));
  expect(commands).toEqual([{ type: 'pause' }, { type: 'speed', speed: 4 }]);
});

it('pausiert beim Öffnen des Menüs nicht und bietet kein Speichern an', () => {
  const { commands } = renderShell(startLinkedStation('westhafen').state, null);
  expect(screen.queryByRole('button', { name: 'Noträumung' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Menü' }));
  expect(commands).toEqual([]);
  expect(screen.queryByRole('button', { name: 'Speichern' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Gemeinsam spielen' }));
  const join = screen.getByRole('button', { name: 'Beitreten' });
  expect((join as HTMLButtonElement).disabled).toBe(true);
  fireEvent.change(screen.getByLabelText('Einladungscode'), {
    target: { value: 'abc234' },
  });
  expect((join as HTMLButtonElement).disabled).toBe(false);
});

it('bietet nach der Streckenauswahl genau die beiden beteiligten Bahnhöfe an', () => {
  const { commands } = renderShell(startLinkedStation('westhafen').state, null);
  fireEvent.click(screen.getByRole('button', { name: 'Menü' }));
  fireEvent.click(screen.getByRole('button', { name: 'Gemeinsam spielen' }));
  const select = screen.getByRole('combobox', { name: 'Strecke' });
  const route = screen.getByRole('option', {
    name: 'Lindenau ↔ Rosenburg',
  }) as HTMLOptionElement;
  fireEvent.change(select, { target: { value: route.value } });
  expect(
    screen
      .getAllByRole('button', { name: /übernehmen/ })
      .map((b) => b.textContent),
  ).toEqual(['Lindenau übernehmen', 'Rosenburg übernehmen']);
  expect(commands).toEqual([]);
});
