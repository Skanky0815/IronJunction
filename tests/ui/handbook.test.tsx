import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { kleinwalde } from '../../src/simulation/kleinwalde';
import { renderShell } from './harness';

function section(book: HTMLElement, title: string) {
  return within(book).getByText(title, { selector: 'summary' })
    .parentElement as HTMLElement;
}

describe('Handbuch', () => {
  it('öffnet in Kleinwalde den Betrieb und zeigt alle vier Kapitel', () => {
    renderShell(kleinwalde());
    fireEvent.click(screen.getByRole('button', { name: 'Handbuch' }));
    const book = screen.getByRole('dialog', { name: 'Handbuch' });
    const chapter = (name: string) =>
      fireEvent.click(within(book).getByRole('tab', { name }));

    expect(
      within(book)
        .getAllByRole('tab')
        .map((tab) => tab.textContent),
    ).toEqual(['Betrieb', 'Wirtschaft', 'Fahrzeuge', 'Stellwerk']);
    expect(section(book, 'Karte und Kopfzeile').hasAttribute('open')).toBe(
      true,
    );
    expect(section(book, 'Fahrplan und Zugmeldebuch').textContent).toContain(
      'Richtzeiten',
    );
    expect(section(book, 'Warum fährt der Zug nicht?').textContent).toContain(
      'Stellwerk → Streckenblock',
    );
    expect(book.querySelector('#zugbildung summary')?.textContent).toContain(
      'Zugbildung',
    );
    chapter('Wirtschaft');
    expect(
      section(book, 'Transportaufträge und Ladearbeit').textContent,
    ).toContain('Ladezone');
    const goods = section(book, 'Warenarten und passende Wagen');
    expect(goods.querySelectorAll('tbody tr')).toHaveLength(39);
    expect(
      within(goods).getByText('Schienen').closest('tr')?.textContent,
    ).toContain('SSml A3 (35 t)');
    expect(
      within(goods).getByText('Bier').closest('tr')?.textContent,
    ).toContain('BI (15 t)');
    expect(
      within(goods).getByText('Expressgut').closest('tr')?.textContent,
    ).toContain('G II c 13 (8 t)');
    expect(
      within(goods).getByText('Kartoffeln').closest('tr')?.textContent,
    ).toContain('G A2 (12 t)');
    expect(
      within(goods).getByText('Schotter').closest('tr')?.textContent,
    ).toContain('Ot II c 12 (12,5 t)');
    chapter('Fahrzeuge');
    expect(
      within(book).getByRole('img', { name: 'Seitenansicht: Preußische T 11' }),
    ).toBeTruthy();
    expect(book.querySelectorAll('.vehicle-preview')).toHaveLength(3);
    expect(book.querySelector('#rangierauftraege summary')?.textContent).toBe(
      'Rangieraufträge',
    );
    chapter('Stellwerk');
    const plan = within(book).getByRole('img', { name: 'Gleisplan Lindenau' });
    expect(plan.querySelectorAll('.plan-position')).toHaveLength(4);
    expect(plan.textContent).toContain('+');
    expect(plan.textContent).toContain('−');
    const block = section(book, 'Streckenblock · Vorblocken und Rückblocken');
    expect(block.querySelectorAll('.line-block-apparatus')).toHaveLength(2);
    expect(block.querySelectorAll('.block-apparatus-cell')).toHaveLength(10);
    expect(
      [...block.querySelectorAll('.hb-action b')].map((el) => el.textContent),
    ).toEqual(['Vorblocken', 'Rückblocken']);
    expect(block.querySelector('button')).toBeNull();
    chapter('Betrieb');
    expect(section(book, 'Karte und Kopfzeile').hasAttribute('open')).toBe(
      true,
    );
  });

  it('zeigt Verspätung, Lagerhinweise und Kuppelstellen im passenden Kapitel', () => {
    renderShell();
    fireEvent.click(screen.getByRole('button', { name: 'Handbuch' }));
    const book = screen.getByRole('dialog', { name: 'Handbuch' });
    const timetable = section(book, 'Fahrplan und Zugmeldebuch');
    expect(timetable.querySelector('.late')?.textContent).toContain('+3 Min.');
    expect(timetable.querySelector('.log-stamp')?.textContent).toContain(
      '09:04',
    );
    fireEvent.click(within(book).getByRole('tab', { name: 'Wirtschaft' }));
    const incoming = book.querySelector('.gauge-input')!;
    fireEvent.focus(incoming);
    expect(within(book).getByRole('tooltip').textContent).toContain('16 t');
    fireEvent.blur(incoming);
    fireEvent.click(within(book).getByRole('tab', { name: 'Fahrzeuge' }));
    const coupling = section(book, 'Kuppeln und Trennen');
    expect(coupling.querySelectorAll('.hb-coupling-marks svg')).toHaveLength(2);
    expect(section(book, 'Lokdienst').querySelectorAll('meter')).toHaveLength(
      3,
    );
  });

  it('distinguishes the two outdoor stops and their driver reports', () => {
    renderShell();
    fireEvent.click(screen.getByRole('button', { name: 'Handbuch' }));
    const book = screen.getByRole('dialog', { name: 'Handbuch' });
    fireEvent.click(within(book).getByRole('tab', { name: 'Fahrzeuge' }));
    const service = section(book, 'Lokdienst');
    for (const word of [
      'Schlacke',
      'Entschlacken',
      'Rauchkammer reinigen',
      'Lore',
      'Meldung vom Lokführer',
    ])
      expect(service.textContent).toContain(word);
    expect(service.textContent).not.toContain('Ladearbeiten starten');
  });

  it('explains radio messages with the in-game radio avatars', () => {
    renderShell();
    fireEvent.click(screen.getByRole('button', { name: 'Handbuch' }));
    const book = screen.getByRole('dialog', { name: 'Handbuch' });
    fireEvent.click(within(book).getByRole('tab', { name: 'Betrieb' }));
    const radio = section(book, 'Betriebsmeldungen');
    expect(
      within(radio).getByRole('img', {
        name: 'Beispiele für Betriebsmeldungen',
      }),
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

it('zeigt alle Haupt-, Vor- und Sperrsignalbilder im gemeinsamen Handbuchmodell', () => {
  renderShell();
  fireEvent.click(screen.getByRole('button', { name: 'Handbuch' }));
  const book = screen.getByRole('dialog', { name: 'Handbuch' });
  fireEvent.click(within(book).getByRole('tab', { name: 'Stellwerk' }));
  fireEvent.click(
    within(book).getByText('Signalbilder', { selector: 'summary' }),
  );
  const signals = section(book, 'Signalbilder');
  expect(within(signals).getAllByTestId('main-signal-art')).toHaveLength(3);
  expect(
    signals
      .querySelector(
        '.hb-figures [data-testid=main-signal-art][data-aspect=diverging]',
      )
      ?.getAttribute('data-arms'),
  ).toBe('2');
  const figures = within(signals).getByTestId('distant-signal-figures');
  expect(within(figures).getAllByTestId('distant-signal-art')).toHaveLength(2);
  for (const aspect of ['halt', 'proceed'])
    expect(figures.querySelector('[data-aspect=' + aspect + ']')).toBeTruthy();
  expect(figures.querySelector('ellipse')).toBeNull();
  const ground = within(signals).getByTestId('ground-signal-figures');
  expect(
    ground.querySelectorAll('[data-testid=ground-art-low][data-view=front]'),
  ).toHaveLength(2);
  expect(within(ground).getAllByTestId('ground-art-mast')).toHaveLength(2);
});
