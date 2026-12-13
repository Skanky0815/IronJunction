import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';

function section(book: HTMLElement, title: string) {
  return within(book).getByText(title, { selector: 'summary' })
    .parentElement as HTMLElement;
}

describe('Handbuch', () => {
  it('distinguishes the two outdoor stops and their driver reports', () => {
    renderShell();
    fireEvent.click(screen.getByRole('button', { name: 'Handbuch' }));
    const book = screen.getByRole('dialog', { name: 'Handbuch' });
    fireEvent.click(within(book).getByRole('tab', { name: 'Fahrzeuge' }));
    const service = section(book, 'Lokdienst');
    for (const word of [
      'W21 gerade',
      'Entschlacken',
      'Rauchkammer warten',
      'Lore',
      'Funk',
    ])
      expect(service.textContent).toContain(word);
    expect(service.textContent).not.toContain('Ladearbeiten starten');
  });

  it('explains radio messages with the in-game radio avatars', () => {
    renderShell();
    fireEvent.click(screen.getByRole('button', { name: 'Handbuch' }));
    const book = screen.getByRole('dialog', { name: 'Handbuch' });
    fireEvent.click(within(book).getByRole('tab', { name: 'Betrieb' }));
    const radio = section(book, 'Funkmeldungen');
    expect(
      within(radio).getByRole('img', { name: 'Beispiele für Funkmeldungen' }),
    ).toBeTruthy();
    expect(radio.querySelectorAll('.radio-avatar')).toHaveLength(3);
    expect(radio.textContent).toContain(
      'Lade- oder Entladeauftrag ganz fertig',
    );
    expect(radio.textContent).toContain('Stellwerk des genannten Signals');
  });

  it('shows front-facing equipment in the interlocking sections', () => {
    renderShell();
    fireEvent.click(screen.getByRole('button', { name: 'Handbuch' }));
    const book = screen.getByRole('dialog', { name: 'Handbuch' });
    fireEvent.click(within(book).getByRole('tab', { name: 'Stellwerk' }));
    const signals = section(book, 'Signalbilder');
    expect(signals.querySelectorAll('[data-view=front]')).toHaveLength(9);
    expect(signals.querySelectorAll('.hb-figure-large')).toHaveLength(7);
    const markers = section(book, 'Gleismarker');
    expect(markers.querySelector('[data-testid=main-signal-art]')).toBeNull();
    expect(
      within(markers).getByTestId('handbook-marker-clearance'),
    ).toBeTruthy();
    expect(
      markers.querySelector('[data-testid=handbook-switch-lantern]'),
    ).toBeNull();
    expect(
      markers.querySelector('[data-testid=handbook-hand-switch]'),
    ).toBeNull();
    expect(markers.textContent).toContain('gesamte Fahrzeugverband');
    expect(
      within(markers)
        .getByTestId('handbook-marker-clearance')
        .querySelectorAll('polygon').length,
    ).toBeGreaterThan(20);
    const switches = section(book, 'Weichen und Hebel');
    expect(
      within(switches).getAllByTestId('handbook-hand-switch'),
    ).toHaveLength(2);
    expect(switches.textContent).toContain('Klicke direkt auf den Handhebel');
    for (const position of ['straight', 'left', 'right', 'rear'])
      expect(
        switches.querySelector(
          `[data-testid=handbook-switch-lantern][data-position=${position}]`,
        ),
      ).not.toBeNull();
  });
});
