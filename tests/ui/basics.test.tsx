import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { scenarios } from '../helpers/scenarios';
import { renderShell, openOptions } from './harness';
import { level as shunterReturn } from '../../src/test-levels/levels/rangierer-rueckweg';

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
  it('zeigt die Vormerkung und lässt sie noch auf Fritz’ Rückweg löschen', () => {
    const game = renderShell(shunterReturn.build());
    const goal = screen.getByTestId('journey-target');
    const stop = button('Fahrauftrag abbrechen');
    expect(stop.disabled).toBe(true);
    game.send({
      type: 'driveTo',
      consistId: 'c1',
      edgeId: 'gleis',
      distance: 273,
    });
    expect(goal.getAttribute('data-target-kind')).toBe('plan');
    expect(goal.textContent).toContain('273 m');
    expect(goal.textContent).toContain('Fritz');
    expect(stop.disabled).toBe(false);
    fireEvent.click(stop);
    expect(stop.disabled).toBe(true);
    expect(goal.getAttribute('data-target-kind')).toBe('none');
    click('Nach Fahrzeug 7 trennen');
    expect(game.latest.state.consists[0].uncoupling?.after).toBe(7);
    expect(goal.textContent).toContain('Rangierer kuppelt ab');
  });

  it('couples, reverses and splits a consist', () => {
    const game = renderShell(scenarios.t3BeforeWagonsOnGl2());
    expect(text('.order-status')).toContain('Halt vor belegtem Gleis');
    game.send({ type: 'couple', consistId: 'c1' });
    game.run(60);
    expect(
      Number(/(\d+) Fzg\./.exec(text('.consist-heading'))?.[1]),
    ).toBeGreaterThan(1);
    game.send({ type: 'reverse', consistId: 'c1' });
    const list = document.querySelector('.consist-list') as HTMLElement;
    expect(within(list).getAllByRole('button')[0].textContent).toContain('T 3');
    click('Nach Fahrzeug 1 trennen');
    game.run(60);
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
    expect(target().textContent).toMatch(/Fahrtziel: Gleis \S+ · Durchfahrt/);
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
  it('shows the T 11 as an automatic train run', () => {
    const game = renderShell();
    game.send({
      type: 'passengerSchedule',
      enabled: true,
      interval: 900,
      locomotiveModel: 'Preußische T 11',
    });
    game.select({
      kind: 'vehicle',
      id: game.latest.state.passenger!.locomotiveId,
    });
    expect(screen.getByRole('heading', { name: /\bT 11$/ })).toBeTruthy();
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
    click('2Stellwerk Fw');
    click('Fahrstraße ab Hs W sperren');
    openOptions();
    fireEvent.click(screen.getByRole('tab', { name: 'Karte & Hilfen' }));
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
        'Hs W2',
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
    openOptions();
    fireEvent.click(screen.getByRole('tab', { name: 'Stellwerk' }));
    const mode = screen.getByLabelText(
      'Stellwerksbedienung',
    ) as HTMLSelectElement;
    fireEvent.change(mode, { target: { value: 'automatic' } });
    expect(game.latest.state.interlockingMode).toBe('automatic');
    fireEvent.click(screen.getByRole('tab', { name: 'Karte & Hilfen' }));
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
    expect(
      within(dialog).getByRole('tab', { selected: true }).textContent,
    ).toBe('Betrieb');
    const tabs = within(dialog).getAllByRole('tab');
    expect(tabs.length).toBeGreaterThan(1);
    for (const tab of tabs) {
      fireEvent.click(tab);
      const chapter = dialog.querySelector('.hb-chapter')!;
      expect(
        chapter.textContent?.trim().length,
        tab.textContent!,
      ).toBeGreaterThan(100);
      expect(chapter.textContent).not.toMatch(/\*\*|^#+ |\]\(/m);
    }
    fireEvent.click(screen.getByRole('tab', { name: 'Stellwerk' }));
    const interlocking = screen.getByTestId('handbook-interlocking');
    expect(
      within(interlocking).getByRole('img', {
        name: 'Hp 2 · Langsamfahrt (Abzweig)',
      }),
    ).toBeTruthy();
    expect(
      [...interlocking.querySelectorAll('.route-pair-switch')].map((figure) =>
        figure.getAttribute('data-position'),
      ),
    ).toEqual(['neutral', 'forward', 'backward']);
    expect(within(interlocking).queryAllByRole('link')).toHaveLength(0);
    fireEvent.click(screen.getByRole('tab', { name: 'Betrieb' }));
    expect(screen.getByTestId('handbook-operations').textContent).not.toContain(
      'Fahrzeuge kaufen und abholen',
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Wirtschaft' }));
    expect(screen.getByTestId('handbook-economy')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Fahrzeuge' }));
    const vehicles = screen.getByTestId('handbook-vehicles');
    expect(vehicles.textContent).not.toMatch(/Kleinwalde|Lindenau|W21/);
    expect(vehicles.textContent).toMatch(/Fahrziel setzen/);
    expect(
      vehicles.querySelectorAll('.vehicle-preview').length,
    ).toBeGreaterThan(0);
    click('Handbuch schließen');
    expect(screen.queryByRole('dialog', { name: 'Handbuch' })).toBeNull();
  });
});

describe('Katalog', () => {
  it('shows groups, details, variants, portraits and search', () => {
    renderShell();
    click('Menü');
    click('Fahrzeugkatalog');
    const dialog = screen.getByRole('dialog', { name: 'Fahrzeugkatalog' });
    const scope = within(dialog);
    const groups = scope.getAllByRole('tab').map((t) => t.textContent!);
    expect(groups.every(Boolean)).toBe(true);
    expect(new Set(groups).size).toBe(groups.length);
    for (const group of ['Loks · S', 'Loks · G', 'Güterwagen', 'Reisezugwagen'])
      expect(groups).toContain(group);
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
    fireEvent.click(scope.getByRole('button', { name: /^G 3 Preu/ }));
    expect(detail().textContent).toContain('45 km/h');
    expect(
      within(detail() as HTMLElement).getByRole('img', {
        name: 'Seitenansicht: Preußische G 3 mit Tender',
      }),
    ).toBeTruthy();
    fireEvent.click(scope.getByRole('tab', { name: 'Güterwagen' }));
    fireEvent.click(scope.getByRole('button', { name: /^Omk\s*A1/ }));
    expect(detail().textContent).toContain('8,8 m');
    fireEvent.click(scope.getByRole('radio', { name: 'mit Bremserhaus' }));
    expect(detail().textContent).toContain('9,3 t (Annahme)');
    fireEvent.click(scope.getByRole('tab', { name: 'Reisezugwagen' }));
    fireEvent.click(scope.getByRole('button', { name: /^C3 / }));
    expect(
      within(detail() as HTMLElement).getByRole('img', {
        name: 'Seitenansicht: C3 · III. Klasse · braun',
      }),
    ).toBeTruthy();
    const listed = () => dialog.querySelectorAll('.catalog-list li').length;
    const unfiltered = listed();
    fireEvent.change(scope.getByLabelText('Bauart suchen'), {
      target: { value: 'kühl' },
    });
    expect(listed()).toBeGreaterThan(0);
    expect(listed()).toBeLessThan(unfiltered);
    fireEvent.click(scope.getByRole('button', { name: /^Nm/ }));
    expect(detail().textContent).toContain('Fisch');
    expect(detail().textContent).not.toContain('Seefisch');
    expect(
      scope.getByRole('img', { name: 'Seitenansicht: Nm · Kühlwagen' }),
    ).toBeTruthy();
    fireEvent.change(scope.getByLabelText('Bauart suchen'), {
      target: { value: 'xyz' },
    });
    expect(listed()).toBe(0);
    expect(scope.getByText('Keine passende Bauart gefunden.')).toBeTruthy();
  });
});

describe('Hauptnavigation', () => {
  it('leads with timetable and orders and marks the current area', () => {
    renderShell();
    const nav = screen.getByRole('navigation', { name: 'Hauptnavigation' });
    const items = within(nav).getAllByRole('button');
    const labels = items.map((b) => b.textContent?.trim() ?? '');
    expect(labels.slice(0, 2)).toEqual(['Fahrplan', 'Aufträge']);
    expect(labels).toContain('Strecke');
    expect(labels.at(-1)).toMatch(/^Kasse [\d.]+ M$/);
    expect(
      screen.getByLabelText('Betriebsstelle Falkenried').textContent,
    ).toContain('Rangierbahnhof');
    const current = () => nav.querySelectorAll('[aria-current="page"]');
    expect(current()).toHaveLength(0);
    for (const [name, expected] of [
      ['Streckenübersicht', 'Strecke'],
      ['Aufträge', 'Aufträge'],
      ['Fahrplan', 'Fahrplan'],
    ]) {
      fireEvent.click(within(nav).getByRole('button', { name }));
      expect(current()).toHaveLength(1);
      expect(current()[0].textContent).toContain(expected);
    }
  });
});
