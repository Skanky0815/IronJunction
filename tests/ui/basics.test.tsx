import { describe, expect, it } from 'vitest';
import { act, fireEvent, screen, within } from '@testing-library/react';
import { scenarios } from '../helpers/scenarios';
import { renderShell } from './harness';

function button(name: string | RegExp) {
  return screen.getByRole('button', { name }) as HTMLButtonElement;
}

function click(name: string | RegExp) {
  fireEvent.click(button(name));
}

function text(selector: string) {
  return document.querySelector(selector)?.textContent ?? '';
}

describe('Fahrzeuginspektor', () => {
  it('couples, reverses and splits a consist', () => {
    const game = renderShell(scenarios.t3BeforeWagonsOnGl2());
    expect(text('.order-status')).toContain('Halt vor belegtem Gleis');
    game.send({ type: 'couple', consistId: 'c1' });
    expect(text('.consist-heading')).toContain('4 Fzg.');
    game.send({ type: 'reverse', consistId: 'c1' });
    const list = document.querySelector('.consist-list') as HTMLElement;
    expect(within(list).getAllByRole('button')[0].textContent).toContain('T 3');
    click('Nach Fahrzeug 1 trennen');
    expect(document.querySelector('.consist-heading')).toBeNull();
  });

  it('shows the journey target and brakes regularly on stop', () => {
    const game = renderShell();
    const target = () => screen.getByTestId('journey-target');
    expect(target().textContent).toContain('Kein Fahrtziel');
    game.send({
      type: 'driveTo',
      consistId: 'c1',
      edgeId: 'g1',
      distance: 400,
    });
    expect(target().textContent).toContain('Fahrtziel: Gleis 2 · Durchfahrt');
    expect(target().getAttribute('data-target-kind')).toBe('journey');
    game.run(6);
    expect(
      parseFloat(screen.getByTestId('speed').textContent ?? ''),
    ).toBeGreaterThan(0);
    click('Anhalten');
    expect(text('.order-status')).toContain('Betriebsbremsung');
    game.run(30);
    expect(screen.getByTestId('speed').textContent).toBe('0 km/h');
    expect(text('.order-status')).toContain('Angehalten');
    expect(screen.queryByTestId('reservation-status')).toBeNull();
    expect(target().textContent).toContain('Kein Fahrtziel');
  });

  it('names a target behind the locomotive after the automatic reversal', () => {
    const game = renderShell();
    game.send({
      type: 'driveTo',
      consistId: 'c1',
      edgeId: 'west',
      distance: 60,
    });
    expect(screen.getByTestId('journey-target').textContent).toMatch(
      /Fahrtziel: Westliche Zufahrt\s*60 m/,
    );
    game.run(2);
    expect(screen.getAllByText('In Fahrt').length).toBeGreaterThan(0);
  });
});

describe('Personenzug einrichten', () => {
  it('sets the interval and shows the T 11 as an automatic train run', () => {
    const game = renderShell();
    click('Fahrplan');
    fireEvent.click(screen.getByRole('tab', { name: 'Personen' }));
    click('Personenzug T 11 einsetzen');
    const interval = () =>
      screen.getByLabelText('Personenzugtakt') as HTMLSelectElement;
    expect(interval().value).toBe('900');
    fireEvent.change(interval(), { target: { value: '600' } });
    expect(game.latest.state.passenger?.interval).toBe(600);
    game.select({
      kind: 'vehicle',
      id: game.latest.state.passenger!.locomotiveId,
    });
    expect(
      screen.getByRole('heading', { name: 'Tenderlok T 11' }),
    ).toBeTruthy();
    expect(
      screen
        .getByRole('status', { name: 'Betriebsart des Streckendienstes' })
        .getAttribute('data-movement-mode'),
    ).toBe('train');
  });
});

describe('Optionen', () => {
  it('switch map overlays without releasing a prepared route', () => {
    const game = renderShell();
    click('Stellwerke');
    click('Fahrstraße ab SpW sperren');
    click('Optionen');
    fireEvent.click(screen.getByRole('tab', { name: 'Ansicht' }));
    for (const name of [
      'Fahrstraßen bei Hover hervorheben',
      'Signale und Weichen bei Hover hervorheben',
      'Gleisnamen anzeigen',
      'Blockabschnitte und Signalmarker anzeigen',
    ]) {
      const toggle = screen.getByRole('switch', { name });
      const before = toggle.getAttribute('aria-checked');
      fireEvent.click(toggle);
      expect(toggle.getAttribute('aria-checked')).not.toBe(before);
      expect(screen.getByTestId('prepared-route').textContent).toContain(
        'SpW – Gl2',
      );
      fireEvent.click(toggle);
    }
    expect(game.latest.ctx!.ui.view.showRoutes).toBe(true);
    expect(
      screen.queryByRole('switch', {
        name: 'Haltetafeln und Prellböcke anzeigen',
      }),
    ).toBeNull();
  });

  it('changes the interlocking mode and hides journey targets', () => {
    const game = renderShell();
    click('Optionen');
    fireEvent.click(screen.getByRole('tab', { name: 'Stellwerk' }));
    const mode = screen.getByLabelText(
      'Stellwerksbedienung',
    ) as HTMLSelectElement;
    fireEvent.change(mode, { target: { value: 'automatic' } });
    expect(game.latest.state.interlockingMode).toBe('automatic');
    fireEvent.click(screen.getByRole('tab', { name: 'Ansicht' }));
    fireEvent.click(
      screen.getByRole('switch', { name: 'Fahrtziel der Lok anzeigen' }),
    );
    expect(game.latest.ctx!.ui.view.showJourneyTargets).toBe(false);
    fireEvent.click(screen.getByRole('tab', { name: 'Tastatur' }));
    expect(screen.getByTestId('keyboard-settings')).toBeTruthy();
  });
});

describe('Handbuch', () => {
  it('shows all chapters with drawn figures and no Markdown remains', () => {
    renderShell();
    click('Handbuch');
    const dialog = screen.getByRole('dialog', { name: 'Handbuch' });
    expect(dialog.textContent).toContain('Willkommen in Falkenried.');
    fireEvent.click(screen.getByRole('tab', { name: 'Stellwerk' }));
    const interlocking = screen.getByTestId('handbook-interlocking');
    expect(
      within(interlocking).getByRole('img', {
        name: 'Hp 2 · Langsamfahrt (Abzweig)',
      }),
    ).toBeTruthy();
    expect(interlocking.querySelectorAll('.hb-route-state')).toHaveLength(9);
    expect(interlocking.querySelectorAll('.hb-table tbody tr')).toHaveLength(3);
    expect(within(interlocking).queryAllByRole('link')).toHaveLength(0);
    fireEvent.click(screen.getByRole('tab', { name: 'Betrieb' }));
    const operations = screen.getByTestId('handbook-operations');
    expect(operations.textContent).toContain('Du startest mit 25.000 M');
    fireEvent.click(screen.getByRole('tab', { name: 'Fahrzeuge' }));
    const vehicles = screen.getByTestId('handbook-vehicles');
    expect(vehicles.textContent).toContain(
      '„Fahrziel setzen“ und das Ziel anklicken',
    );
    expect(vehicles.querySelectorAll('.vehicle-preview')).toHaveLength(3);
    expect(vehicles.textContent).toContain(
      'unter „Optionen“ im Abschnitt „Tastatur“',
    );
    click('Handbuch schließen');
    expect(screen.queryByRole('dialog', { name: 'Handbuch' })).toBeNull();
  });

  it('opens on first start and can be turned off for later starts', () => {
    window.localStorage.removeItem('ironjunction.handbookOnStart');
    const game = renderShell();
    expect(screen.queryByRole('dialog', { name: 'Handbuch' })).toBeNull();
    act(() => game.latest.ctx!.ui.panels.openStartHandbook());
    const dialog = screen.getByRole('dialog', { name: 'Handbuch' });
    expect(dialog.textContent).toContain('So startest du');
    fireEvent.click(
      screen.getByRole('checkbox', { name: 'Handbuch beim Spielstart öffnen' }),
    );
    click('Mit der T 3 loslegen');
    expect(screen.queryByRole('dialog', { name: 'Handbuch' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Tenderlok T 3' })).toBeTruthy();
    expect(window.localStorage.getItem('ironjunction.handbookOnStart')).toBe(
      'false',
    );
  });
});

describe('Katalog', () => {
  it('shows groups, details, variants, portraits and search', () => {
    renderShell();
    click('Katalog');
    const dialog = screen.getByRole('dialog', { name: 'Fahrzeugkatalog' });
    const scope = within(dialog);
    expect(scope.getAllByRole('tab').map((t) => t.textContent)).toEqual([
      'Loks · S',
      'Loks · P',
      'Loks · G',
      'Loks · T',
      'Wagen · Güter',
      'Wagen · Person',
    ]);
    const detail = () => dialog.querySelector('.catalog-detail')!;
    fireEvent.click(scope.getByRole('tab', { name: 'Loks · S' }));
    fireEvent.click(scope.getByRole('button', { name: /^S 9/ }));
    expect(detail().textContent).toContain('110 km/h');
    expect(
      within(detail() as HTMLElement).getByRole('img', {
        name: 'Seitenansicht: Preußische S 9 mit Tender',
      }),
    ).toBeTruthy();
    fireEvent.click(scope.getByRole('tab', { name: 'Loks · G' }));
    fireEvent.click(scope.getByRole('button', { name: /^G 8.1/ }));
    expect(detail().textContent).toContain('55 km/h');
    expect(detail().textContent).toContain('Kaufpreis');
    fireEvent.click(scope.getByRole('button', { name: /^G 3/ }));
    expect(detail().textContent).toContain('45 km/h');
    expect(
      within(detail() as HTMLElement).getByRole('img', {
        name: 'Seitenansicht: Preußische G 3 mit Tender',
      }),
    ).toBeTruthy();
    fireEvent.click(scope.getByRole('tab', { name: 'Wagen · Güter' }));
    fireEvent.click(scope.getByRole('button', { name: /^Omk/ }));
    expect(detail().textContent).toContain('8,8 m');
    fireEvent.click(scope.getByRole('radio', { name: 'mit Bremserhaus' }));
    expect(detail().textContent).toContain('9,3 t (Annahme)');
    fireEvent.click(scope.getByRole('tab', { name: 'Wagen · Person' }));
    fireEvent.click(
      scope.getByRole('button', { name: /Dreiachsige Abteilwagen/ }),
    );
    fireEvent.change(scope.getByRole('combobox', { name: 'Bauart' }), {
      target: { value: 'c3' },
    });
    expect(
      within(detail() as HTMLElement).getByRole('img', {
        name: 'Seitenansicht: C3 · III. Klasse · braun',
      }),
    ).toBeTruthy();
    fireEvent.change(scope.getByLabelText('Bauart suchen'), {
      target: { value: 'kühl' },
    });
    expect(dialog.querySelectorAll('.catalog-list li')).toHaveLength(0);
    expect(scope.getByText('Keine passende Bauart gefunden.')).toBeTruthy();
  });
});

describe('Hauptnavigation', () => {
  it('leads with timetable and orders and marks the current area', () => {
    renderShell();
    const nav = screen.getByRole('navigation', { name: 'Hauptnavigation' });
    const items = within(nav).getAllByRole('button');
    expect(items.map((b) => b.textContent)).toEqual([
      'Fahrplan',
      'Aufträge',
      'Stellwerke',
      'Betriebe',
      'Kasse 25.000 M',
    ]);
    expect(
      screen.getByLabelText('Betriebsstelle Falkenried').textContent,
    ).toContain('Rangierbahnhof');
    const current = () => nav.querySelectorAll('[aria-current="page"]');
    expect(current()).toHaveLength(0);
    for (const [name, expected] of [
      ['Stellwerke', 'Stellwerke'],
      ['Aufträge', 'Aufträge'],
      ['Fahrplan', 'Fahrplan'],
    ]) {
      fireEvent.click(within(nav).getByRole('button', { name }));
      expect(current()).toHaveLength(1);
      expect(current()[0].textContent).toContain(expected);
    }
  });
});
