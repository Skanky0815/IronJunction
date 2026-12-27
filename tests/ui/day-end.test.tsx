import { stationKeys } from '../../src/shared/district';
import {
  DAY,
  SERVICE_END,
  SERVICE_START,
} from '../../src/simulation/service-day';
import { manualService, slotRuns } from '../../src/simulation/operating-runs';
import { startStation } from '../../src/simulation/district';
import { turnTable } from '../../src/simulation/turntable';
import { describe, expect, it } from 'vitest';
import { act, fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';
import { createGame } from '../../src/simulation/fixed-timetable';
import { createWorld } from '../../src/simulation/world';

const dialog = () => screen.queryByRole('dialog', { name: 'Dienstende' });
const headerButton = () =>
  within(screen.getByRole('banner')).queryByRole('button', {
    name: 'Dienst beenden',
  });

function beforeNine(s = createWorld()) {
  s.time = 21 * 3600 - 1;
  s.paused = false;
  return s;
}

describe('Dienstende', () => {
  it('meldet um 21 Uhr das Dienstende, lässt weiterspielen und beendet den Tag über den Knopf', () => {
    const game = renderShell(beforeNine(), null);
    expect(dialog()).toBeNull();
    expect(headerButton()).toBeNull();
    game.run(2);
    expect(dialog()).not.toBeNull();
    fireEvent.click(
      within(dialog()!).getByRole('button', { name: 'Weiterspielen' }),
    );
    expect(dialog()).toBeNull();
    game.run(2);
    expect(dialog()).toBeNull();
    fireEvent.click(headerButton()!);
    fireEvent.click(
      within(dialog()!).getByRole('button', { name: 'Dienst beenden' }),
    );
    expect(game.commands).toContainEqual({ type: 'endDay' });
    expect(game.latest.state.time).toBe(86400 + 8 * 3600);
    expect(screen.getByText(/TAG 02/)).toBeTruthy();
    expect(headerButton()).toBeNull();
  });

  it('zeigt die Tagesbilanz mit Nachtpauschale', () => {
    const s = beforeNine();
    s.time = 21 * 3600;
    s.ledger.days = [{ period: 0, income: 300, expenses: 120 }];
    renderShell(s, null);
    const table = within(dialog()!).getByRole('table', {
      name: 'Tagesbilanz',
    });
    expect(table.textContent).toContain('Einnahmen heute');
    expect(table.textContent).toContain('Nachtpauschale');
    expect(table.textContent).toContain('Tagesergebnis');
  });

  it('nennt die Züge, auf die noch gewartet wird, und sperrt das Beenden', () => {
    const s = createGame();
    s.time = 21 * 3600;
    s.passenger!.phase = 'arriving';
    renderShell(s, null);
    const open = dialog()!;
    expect(open.textContent).toContain('Warten auf: Personenzug');
    const end = within(open).getByRole('button', { name: 'Dienst beenden' });
    expect((end as HTMLButtonElement).disabled).toBe(true);
  });

  it('ordnet aus der Wartemeldung nach Bestätigung eine Noträumung an', () => {
    const s = createGame();
    s.time = 21 * 3600;
    s.passenger!.phase = 'arriving';
    const game = renderShell(s, null);
    fireEvent.click(
      within(dialog()!).getByRole('button', { name: 'Noträumung' }),
    );
    const confirm = screen.getByRole('dialog', { name: 'Noträumung' });
    expect(confirm.textContent).toContain('2.000');
    expect(confirm.textContent).toContain('Noch unterwegs: Personenzug');
    expect(confirm.textContent).toContain(
      'Laufende Fahrplanfahrten werden zurückgesetzt',
    );
    fireEvent.click(within(confirm).getByRole('button', { name: 'Abbrechen' }));
    expect(game.commands).not.toContainEqual({ type: 'emergencyClearance' });
    fireEvent.click(
      within(dialog()!).getByRole('button', { name: 'Weiterspielen' }),
    );
    fireEvent.click(
      within(screen.getByRole('banner')).getByRole('button', {
        name: 'Noträumung',
      }),
    );
    fireEvent.click(
      within(screen.getByRole('dialog', { name: 'Noträumung' })).getByRole(
        'button',
        { name: 'Noträumung anordnen' },
      ),
    );
    expect(game.commands).toContainEqual({ type: 'emergencyClearance' });
    expect(game.latest.state.time).toBe(86400 + 8 * 3600);
    expect(s.passenger!.phase).toBe('arriving');
    expect(game.latest.state.passenger!.phase).toBe('scheduled');
    expect(dialog()).toBeNull();
    expect(screen.queryByRole('dialog', { name: 'Noträumung' })).toBeNull();
  });
});

it('sperrt den Abschluss bei bewegter Drehscheibe auch im Dialog', () => {
  const s = startStation('westhafen');
  s.time = 21 * 3600;
  turnTable(s, { stall: 1 });
  renderShell(s, null);
  const panel = within(dialog()!);
  expect(panel.getByText(/Drehscheibe dreht noch/)).toBeTruthy();
  expect(
    panel
      .getByRole('button', { name: 'Dienst beenden' })
      .hasAttribute('disabled'),
  ).toBe(true);
});

it('zeigt den späteren Fahrtbeginn ohne eine Noträumung vorzuschlagen', () => {
  const s = startStation('westhafen');
  s.time = 21 * 3600;
  const train = s.scheduledRuns!.find((r) => r.service === 'goods')!;
  s.scheduledRuns = [train];
  train.number = 6712;
  s.consists.find((c) => c.id === train.consistId)!.train = {
    category: 'Dg',
    number: train.number,
  };
  train.due = s.time + 17 * 60;
  train.slot = s.time - 60;
  renderShell(s, null);
  const panel = within(dialog()!);
  expect(panel.getByRole('status').textContent).toContain(
    'Dg 6712 (Start 21:17 Uhr)',
  );
  expect(
    panel
      .getByRole('button', { name: 'Dienst beenden' })
      .hasAttribute('disabled'),
  ).toBe(true);
  expect(panel.queryByRole('button', { name: 'Noträumung' })).toBeNull();
});

it.each(stationKeys)(
  'sperrt den Dialog in %s bis zur letzten Fahrt und startet dann den Folgetag',
  (id) => {
    const idle = startStation(id);
    idle.time = SERVICE_END;
    for (const r of slotRuns(idle)) {
      r.slot += DAY;
      r.due += DAY;
      r.arrival += DAY;
      r.departure += DAY;
    }
    const active = structuredClone(idle);
    const manual = manualService(active);
    if (manual)
      active.consists.find((c) => c.id === manual.consistId)!.speed = 2;
    else if (active.passenger) active.passenger.phase = 'arriving';
    else {
      const train = slotRuns(active)[0];
      train.slot -= DAY;
      train.due -= DAY;
      train.arrival -= DAY;
      train.departure -= DAY;
      train.phase = 'inbound';
    }
    const game = renderShell(active, null);
    const end = () =>
      within(dialog()!).getByRole('button', { name: 'Dienst beenden' });
    expect(end().hasAttribute('disabled')).toBe(true);
    fireEvent.click(end());
    expect(game.commands).not.toContainEqual({ type: 'endDay' });
    act(() => game.latest.set(() => idle));
    expect(end().hasAttribute('disabled')).toBe(false);
    fireEvent.click(end());
    expect(game.latest.state.time).toBe(DAY + SERVICE_START);
    expect(dialog()).toBeNull();
  },
);
