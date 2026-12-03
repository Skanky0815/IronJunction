import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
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
  it('shows reserved goods and wagons and moves a cancelled transport below', () => {
    renderShell();
    nav('Aufträge');
    const open = card('Schotterwerk → Lindenau');
    expect(open.textContent).toContain('45 t Schotter');
    expect(open.textContent).toContain('Disponiert');
    expect(open.textContent).toContain('K.P.E.V. Om 41201');
    expect(open.querySelector('.transport-blocker')?.textContent).toContain(
      'Ladezone am Schotterwerk',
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

  it('selects a consist from the wagon tab next to the loading button', () => {
    renderShell();
    nav('Aufträge');
    fireEvent.click(screen.getByRole('tab', { name: 'Wagen' }));
    const group = document.querySelector<HTMLElement>('.cargo-consist')!;
    const load = within(group).getByRole('button', {
      name: 'Ladearbeiten starten',
    }) as HTMLButtonElement;
    expect(load.disabled).toBe(true);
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
      'VERARBEITER',
      'Arbeitszeit 06:00–18:00',
      'Rundholz',
      'Produktion aktiv',
    ])
      expect(dialog.textContent).toContain(text);
    fireEvent.click(within(dialog).getByRole('tab', { name: 'Westhafen' }));
    expect(dialog.textContent).toContain('NACHBARBAHNHOF');
    nav('Betriebe');
    expect(
      screen.queryByRole('dialog', { name: 'Betriebsübersicht' }),
    ).toBeNull();
  });

  it('runs passenger and through trains on a fixed timetable in a new game', () => {
    renderShell(createGame());
    nav('Fahrplan');
    const dialog = screen.getByRole('dialog', { name: 'Fahrplan' });
    fireEvent.click(within(dialog).getByRole('tab', { name: 'Personen' }));
    const planned = within(dialog)
      .getByRole('region', { name: 'Zugmeldebuch' })
      .querySelector('.planned-row')!;
    expect(planned.textContent).toContain('802');
    expect(planned.textContent).toContain('geplant');
    expect(dialog.textContent).toContain('Fester Takt alle 30 min');
    expect(dialog.textContent).toContain('nächste Fahrt 08:15 Uhr');
    const take = within(dialog).getByRole('button', {
      name: 'Lok übernehmen',
    }) as HTMLButtonElement;
    expect(take.disabled).toBe(true);
    fireEvent.click(within(dialog).getByRole('tab', { name: 'Durchgang' }));
    expect(dialog.textContent).toContain('nächste Fahrt 08:45 Uhr');
    fireEvent.click(within(dialog).getByRole('tab', { name: 'Übergabe' }));
    expect(
      within(dialog).getByRole('button', {
        name: 'Übergabezug G 8.1 anfordern',
      }),
    ).toBeTruthy();
  });
});
