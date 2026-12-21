import { describe, expect, it } from 'vitest';
import { act, fireEvent, screen, within } from '@testing-library/react';
import { createGame } from '../../src/simulation/fixed-timetable';
import { renderShell } from './harness';

function nav(name: string) {
  const bar = screen.getByRole('navigation', { name: 'Hauptnavigation' });
  fireEvent.click(within(bar).getByRole('button', { name }));
}

function card(text: string) {
  return [...document.querySelectorAll<HTMLElement>('.transport-card')].find(
    (c) => c.textContent?.includes(text),
  )!;
}

describe('Aufträge und Betriebe', () => {
  it('assigns a wagon on confirmation and moves a cancelled transport below', () => {
    renderShell();
    nav('Aufträge');
    const open = card('Schotterwerk → Lindenau');
    expect(open.textContent).toContain('45 t Schotter');
    expect(open.textContent).toMatch(/offen\s+45 t\s+· zugewiesen\s+0 t/);
    const assignment = open.querySelector('details')!;
    assignment.open = true;
    const select = within(assignment).getByLabelText('Freier Wagen');
    fireEvent.change(select, { target: { value: 'wagen-01' } });
    expect(open.textContent).toMatch(/offen\s+45 t\s+· zugewiesen\s+0 t/);
    fireEvent.click(
      within(assignment).getByRole('button', { name: 'Zuweisung bestätigen' }),
    );
    expect(open.textContent).toContain('Disponiert');
    expect(open.textContent).toMatch(/offen\s+30 t\s+· zugewiesen\s+15 t/);
    expect(open.textContent).toContain('Wagen: Om 41201');
    expect(
      within(select).queryByRole('option', { name: /Om 41201/ }),
    ).toBeNull();
    expect(open.querySelector('.transport-blocker')?.textContent).toContain(
      'Schotterwerk anklicken',
    );
    expect(card('Rundholz').textContent).toContain('nächsten Übergabe');
    fireEvent.click(
      within(open).getByRole('button', { name: 'Auftrag abbrechen' }),
    );
    const cancelled = document.querySelector<HTMLElement>(
      '.transport-card[data-status="cancelled"]',
    )!;
    expect(cancelled.textContent).toContain('Abgebrochen');
    expect(within(cancelled).queryAllByRole('button')).toHaveLength(0);
  });

  it('fasst offene Transporte nach Fracht und Ziel zusammen', () => {
    const state = createGame();
    const gravel = state.economy.transports.find(
      (t) => t.commodity === 'Schotter',
    )!;
    gravel.amount = 20;
    state.economy.transports.push({ ...gravel, id: 'T30', amount: 25 });
    renderShell(state);
    nav('Aufträge');
    const group = screen
      .getByText('45 t Schotter → Lindenau')
      .closest('article')!;
    expect(group.querySelector(':scope > small')?.textContent).toMatch(
      /offen\s+45 t/,
    );
    const parts = within(group).getByText('2 Teilaufträge').closest('details')!;
    expect(parts.open).toBe(false);
    parts.open = true;
    expect(within(parts).getAllByText('Schotterwerk → Lindenau')).toHaveLength(
      2,
    );
    expect(screen.getAllByText('Lindenau → Sägewerk').length).toBeGreaterThan(
      0,
    );
    expect(screen.getByText('Lindenau → Güterschuppen')).toBeTruthy();
  });

  it('selects a consist from the wagon tab without a manual loading button', () => {
    renderShell();
    nav('Aufträge');
    fireEvent.click(screen.getByRole('tab', { name: 'Wagen' }));
    const group = document.querySelector<HTMLElement>('.cargo-consist')!;
    expect(
      within(group).queryByRole('button', { name: 'Ladearbeiten starten' }),
    ).toBeNull();
    fireEvent.click(within(group).getByRole('button', { name: 'Auswählen' }));
    expect(screen.queryByRole('dialog', { name: 'Aufträge' })).toBeNull();
    expect(document.querySelector('.vehicle-details')).not.toBeNull();
  });

  it('opens the industry overview with tabs, stocks and production', () => {
    const game = renderShell();
    game.run(1);
    nav('Betriebe');
    const dialog = screen.getByRole('dialog', { name: 'Betriebsübersicht' });
    for (const text of [
      'Arbeitszeit06:00–18:00',
      'Verladung09:00–16:00',
      'Rundholz',
      'Produktion aktiv',
    ])
      expect(dialog.textContent).toContain(text);
    expect(
      within(dialog).getByRole('button', {
        name: 'Karte auf Sägewerk richten',
      }),
    ).toBeTruthy();
    expect(dialog.textContent).not.toContain('VERARBEITER');
    const input = within(dialog).getAllByText('EINGANG')[0];
    expect(input.closest('.flow-title')?.textContent).toContain(
      'Lager der angelieferten Rohstoffe',
    );
    const extra = dialog.querySelector('.gauge-extra.gauge-input')!;
    fireEvent.mouseEnter(extra);
    expect(dialog.querySelector('.flow-tip.shown')!.textContent).toMatch(
      /^Unterwegs: .* noch nicht im Lager$/,
    );
    fireEvent.mouseEnter(dialog.querySelector('.gauge-mark')!);
    expect(dialog.querySelector('.flow-tip.shown')!.textContent).toMatch(
      /^Mindestbestand/,
    );
    expect(within(dialog).queryByRole('tab', { name: 'Westhafen' })).toBeNull();
    expect(within(dialog).queryByRole('tab', { name: 'Lindenau' })).toBeNull();
    nav('Betriebe');
    expect(
      screen.queryByRole('dialog', { name: 'Betriebsübersicht' }),
    ).toBeNull();
  });

  it('keeps earlier and later trains of the day in one list without duplicates', () => {
    const game = renderShell(createGame());
    act(() => {
      game.latest.ctx!.command({ type: 'interlockingMode', mode: 'automatic' });
    });
    game.run(2 * 3600);
    nav('Fahrplan');
    const rows = [
      ...screen
        .getByRole('region', { name: 'Zugmeldebuch' })
        .querySelectorAll('tbody tr'),
    ];
    const numbers = rows.map((r) => r.querySelector('th')!.textContent);
    expect(new Set(numbers).size).toBe(numbers.length);
    expect(numbers).toContain('802');
    expect(rows.some((r) => r.classList.contains('planned-row'))).toBe(true);
    const next = rows.findIndex((r) => r.classList.contains('next-train'));
    expect(next).toBeGreaterThan(0);
  });

  it('shows the whole day of the fixed timetable in a new game', () => {
    renderShell(createGame());
    nav('Fahrplan');
    const dialog = screen.getByRole('dialog', { name: 'Fahrplan' });
    expect(
      within(dialog).getByRole('tab', { name: 'Zugmeldebuch', selected: true }),
    ).toBeTruthy();
    expect(
      within(dialog).getByRole('tab', { name: 'Zugläufe im Netz' }),
    ).toBeTruthy();
    const rows = within(dialog)
      .getByRole('region', { name: 'Zugmeldebuch' })
      .querySelectorAll('tbody tr');
    expect(rows.length).toBeGreaterThan(30);
    expect(rows[0].textContent).toContain('802');
    expect(rows[0].classList.contains('next-train')).toBe(true);
    expect(rows[rows.length - 1].textContent).toMatch(/2\d:\d\d/);
    const numbers = [...rows].map((r) => r.querySelector('th')!.textContent);
    expect(new Set(numbers).size).toBe(numbers.length);
  });
});
