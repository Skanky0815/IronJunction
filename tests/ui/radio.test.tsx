import { testgleisState } from '../../src/test-levels/levels/e2e-testgleis';
import type { CabAction } from '../../src/shared/protocol';
import { atOutdoorStand } from '../../src/test-levels/levels/e2e-bw-wartung';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen, within } from '@testing-library/react';
import { renderWithGame, Shell, openOptions } from './harness';
import { TOAST_MS } from '../../src/ui/radio/radio-feed';
import { RadioToasts } from '../../src/ui/radio/RadioToasts';
import { validateSave } from '../../src/persistence/save';
import { storeState } from '../../src/simulation/economy-state';
import { quarryGameSetup } from '../../src/review/quarry-game-setup';
import type { GameState } from '../../src/shared/types';

beforeEach(() => {
  window.localStorage.removeItem('ironjunction.radioCategories');
  window.localStorage.removeItem('ironjunction.regionalVoice');
});

function renderRadio(initial?: GameState) {
  return renderWithGame(
    (ctx) => (
      <>
        <Shell ctx={ctx} />
        <RadioToasts ctx={ctx} />
      </>
    ),
    initial,
  );
}

function haltAtSpW(game: ReturnType<typeof renderRadio>) {
  game.send({ type: 'lockDetectedRoute', signalId: 'SpW' });
  game.send({ type: 'driveTo', consistId: 'c1', edgeId: 'g1', distance: 300 });
  game.run(240);
}

function setStock(game: ReturnType<typeof renderRadio>, amount: number) {
  act(() =>
    game.latest.set((prev) => {
      const next = structuredClone(prev);
      storeState(next, 'mine', 'Schotter')!.amount = amount;
      return next;
    }),
  );
}

describe('Betriebsmeldungen', () => {
  it('blendet neue Meldungen nach dem Schließen unter der Maus wieder aus', () => {
    vi.useFakeTimers();
    try {
      const game = renderRadio(quarryGameSetup());
      game.send({ type: 'loadQuarry', consistId: 'c1' });
      game.send({ type: 'pause' });
      game.run(3);
      const calls = () =>
        screen.queryByRole('region', { name: 'Betriebsmeldungen' });
      const close = screen.getByRole('button', { name: 'Meldung schließen' });
      fireEvent.mouseOver(close);
      fireEvent.click(close);
      expect(calls()).toBeNull();
      setStock(game, 0);
      game.run(3);
      expect(calls()?.textContent).toContain('Bunker is leer');
      act(() => {
        vi.advanceTimersByTime(TOAST_MS + 250);
      });
      expect(calls()).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('zeigt den letzten Rangiererruf als Einblendung und alle Abstände im Protokoll', () => {
    const s = testgleisState();
    s.paused = false;
    const game = renderRadio(s);
    const send = (action: CabAction) =>
      game.send({ type: 'cab', locomotiveId: 'lok-01', action });
    send({ kind: 'take' });
    send({ kind: 'direction', value: 75 });
    send({ kind: 'route', edgeId: 'zufahrt', distance: 90 });
    send({ kind: 'brake', value: 0 });
    send({ kind: 'throttle', value: 100 });
    game.run(25);
    const calls = screen.getByRole('region', { name: 'Betriebsmeldungen' });
    expect(within(calls).getByRole('article').textContent).toContain('Stopp!');
    expect(within(calls).queryByText(/Noch /)).toBeNull();
    fireEvent.click(
      screen.getByRole('button', { name: /^Betriebsmeldungen öffnen/ }),
    );
    const log = screen.getByRole('complementary', {
      name: 'Betriebsmeldungen',
    });
    for (const call of ['Noch 10 Meter!', 'Noch 5 Meter!', 'Noch 2!', 'Stopp!'])
      expect(within(log).getByText(call, { exact: false })).toBeTruthy();
  });

  it('meldet das Entschlacken erst nach Abschluss mit Sprung zur Lok', () => {
    const s = atOutdoorStand('pit');
    s.paused = false;
    const game = renderRadio(s);
    game.send({ type: 'service', kind: 'deslag', consistId: 'c1' });
    game.run(59);
    expect(
      screen.queryByRole('region', { name: 'Betriebsmeldungen' }),
    ).toBeNull();
    game.run(2);
    const calls = screen.getByRole('region', { name: 'Betriebsmeldungen' });
    expect(calls.textContent).toContain('Otto Krüger');
    expect(calls.textContent).toContain('Aschkasten');
    expect(within(calls).getByRole('button', { name: 'Zur Lok' })).toBeTruthy();
  });

  it('zeigt Emil Kroll beim ersten Schotter im Wagen im Meldungsfenster', () => {
    const game = renderRadio(quarryGameSetup());
    game.send({ type: 'loadQuarry', consistId: 'c1' });
    game.send({ type: 'pause' });
    game.run(1);
    expect(screen.queryByText(/Emil vom Schotterwerk/)).toBeNull();
    game.run(2);
    const toasts = screen.getByRole('region', { name: 'Betriebsmeldungen' });
    expect(toasts.textContent).toContain('Emil Kroll');
    expect(toasts.textContent).toContain('Der Schotter läuft');
  });

  it('zeigt bei unterbrochenem Schotterfluss nur eine Warnung und eine Wiederaufnahme', () => {
    const game = renderRadio(quarryGameSetup());
    game.send({ type: 'loadQuarry', consistId: 'c1' });
    game.send({ type: 'pause' });
    game.run(3);
    setStock(game, 0);
    game.run(3);
    expect(screen.getAllByText(/Bunker is leer/)).toHaveLength(1);
    setStock(game, 10);
    game.run(1);
    expect(screen.getAllByText(/Schotter läuft wieder/)).toHaveLength(1);
  });

  it('zeigt beim Start keine alten Meldungen und keine ungelesenen Meldungen', () => {
    renderRadio();
    expect(
      screen.queryByRole('region', { name: 'Betriebsmeldungen' }),
    ).toBeNull();
    expect(
      screen.getByRole('button', { name: 'Betriebsmeldungen öffnen' }),
    ).toBeTruthy();
  });

  it('blendet den Halt vor einem Signal ein und springt zu Lok und Stellwerk', () => {
    const game = renderRadio();
    haltAtSpW(game);
    const toasts = screen.getByRole('region', { name: 'Betriebsmeldungen' });
    expect(toasts.textContent).toMatch(
      /„Steh vor Signal Fw · Hs W\. Ick will nach [^“]+\.“/,
    );
    expect(toasts.textContent).toContain('Otto Krüger · Lok T 3');
    expect(
      within(toasts).getAllByRole('img', { name: 'Otto Krüger' }).length,
    ).toBeGreaterThan(0);
    fireEvent.click(within(toasts).getByRole('button', { name: 'Zur Lok' }));
    expect(game.latest.ctx!.ui.nav.selection).toEqual({
      kind: 'vehicle',
      id: 'lok-01',
    });
    const box = game.latest.state.network.signals.find((s) => s.id === 'SpW')!;
    fireEvent.click(
      within(toasts).getByRole('button', {
        name: `Stellwerk ${box.interlockingId}`,
      }),
    );
    expect(game.latest.ctx!.ui.nav.selection).toEqual({
      kind: 'interlocking',
      id: box.interlockingId,
    });
  });

  it('zählt ungelesene Meldungen und filtert das Protokoll nach Absender', () => {
    const game = renderRadio();
    haltAtSpW(game);
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Betriebsmeldungen öffnen, 1 neue Meldung',
      }),
    );
    const log = screen.getByRole('complementary', {
      name: 'Betriebsmeldungen',
    });
    expect(within(log).getByRole('region', { name: 'Neu · 1' })).toBeTruthy();
    expect(
      screen.queryByRole('region', { name: 'Betriebsmeldungen' }),
    ).toBeNull();
    expect(log.textContent).toContain('Steh vor Signal Fw · Hs W');
    fireEvent.click(within(log).getByRole('button', { name: 'Lokführer' }));
    expect(log.textContent).not.toContain('Steh vor Signal Fw · Hs W');
    fireEvent.click(
      within(log).getByRole('button', { name: 'Protokoll schließen' }),
    );
    expect(
      screen.getByRole('button', { name: 'Betriebsmeldungen öffnen' }),
    ).toBeTruthy();
  });

  it('leert nur das Protokoll, auch über Speichern und Laden hinweg', () => {
    const game = renderRadio();
    game.send({
      type: 'planShunting',
      locomotiveId: 'lok-01',
      steps: [{ kind: 'drive', edgeId: 'g4', distance: 200, label: 'Gleis 5' }],
    });
    game.send({ type: 'startShunting', locomotiveId: 'lok-01' });
    game.run(1);
    const ledger = structuredClone(game.latest.state.ledger);
    fireEvent.click(
      screen.getByRole('button', { name: /^Betriebsmeldungen öffnen/ }),
    );
    const log = () =>
      screen.getByRole('complementary', { name: 'Betriebsmeldungen' });
    const clear = () =>
      within(log()).getByRole('button', { name: 'Protokoll leeren' });
    expect(log().textContent).toContain('Ziel: Gleis 5');
    fireEvent.click(clear());
    expect(log().textContent).not.toContain('Ziel: Gleis 5');
    expect(log().textContent).toContain('Keine Meldungen.');
    expect(clear().hasAttribute('disabled')).toBe(true);
    expect(game.latest.state.ledger).toEqual(ledger);
    const saved = validateSave(JSON.parse(JSON.stringify(game.latest.state)));
    expect(saved.radioClearedAt).toBe(game.latest.state.radioClearedAt);
    game.send({ type: 'pause' });
    game.send({ type: 'pause' });
    expect(log().textContent).toContain('Keine Meldungen.');
    game.run(600);
    expect(log().textContent).not.toContain('Keine Meldungen.');
    expect(log().textContent).not.toContain('Ziel: Gleis 5');
  });

  it('blendet allgemeine Betriebsmeldungen zunächst aus und merkt sich die Auswahl', () => {
    const game = renderRadio();
    haltAtSpW(game);
    const open = () =>
      fireEvent.click(
        screen.getByRole('button', { name: /^Betriebsmeldungen öffnen/ }),
      );
    const close = () =>
      fireEvent.click(
        screen.getByRole('button', { name: 'Protokoll schließen' }),
      );
    open();
    const log = () =>
      screen.getByRole('complementary', { name: 'Betriebsmeldungen' });
    const system = () => within(log()).getByRole('button', { name: 'Betrieb' });
    expect(system().getAttribute('aria-pressed')).toBe('false');
    expect(log().textContent).not.toContain('Fahrstraße');
    expect(game.latest.state.events.some((e) => !e.radio)).toBe(true);
    fireEvent.click(system());
    expect(log().textContent).toContain('Betrieb');
    expect(
      log().querySelectorAll('.radio-avatar.system').length,
    ).toBeGreaterThan(0);
    close();
    open();
    expect(system().getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(system());
    expect(log().querySelectorAll('.radio-avatar.system')).toHaveLength(0);
  });

  it('wechselt die Sprachfärbung, ohne Absender, Porträt oder Fakten zu ändern', () => {
    const game = renderRadio();
    game.send({
      type: 'planShunting',
      locomotiveId: 'lok-01',
      steps: [{ kind: 'drive', edgeId: 'g4', distance: 200, label: 'Gleis 5' }],
    });
    game.send({ type: 'startShunting', locomotiveId: 'lok-01' });
    game.run(1);
    const toasts = () =>
      screen.getByRole('region', { name: 'Betriebsmeldungen' });
    expect(toasts().textContent).toContain(
      '„Ick fang jetzt an, Ziel: Gleis 5.“',
    );
    openOptions();
    fireEvent.click(screen.getByRole('tab', { name: 'Ansicht' }));
    fireEvent.click(
      screen.getByRole('switch', {
        name: 'Regionale Sprachfärbung in Meldungen',
      }),
    );
    expect(toasts().textContent).toContain(
      '„Ich fange jetzt mit dem Rangierauftrag an, Ziel: Gleis 5.“',
    );
    expect(toasts().textContent).toContain('Otto Krüger · Lok T 3');
    expect(
      within(toasts()).getAllByRole('img', { name: 'Otto Krüger' }).length,
    ).toBeGreaterThan(0);
    expect(window.localStorage.getItem('ironjunction.regionalVoice')).toBe(
      'false',
    );
  });

  it('zählt eine per Knopf oder X bestätigte Meldung nicht mehr als neu', () => {
    const game = renderRadio();
    haltAtSpW(game);
    const toasts = screen.getByRole('region', { name: 'Betriebsmeldungen' });
    fireEvent.click(within(toasts).getByRole('button', { name: 'Zur Lok' }));
    expect(
      screen.getByRole('button', { name: 'Betriebsmeldungen öffnen' }),
    ).toBeTruthy();
    fireEvent.click(
      within(toasts).getByRole('button', { name: 'Meldung schließen' }),
    );
    expect(
      screen.queryByRole('region', { name: 'Betriebsmeldungen' }),
    ).toBeNull();
    fireEvent.click(
      screen.getByRole('button', { name: 'Betriebsmeldungen öffnen' }),
    );
    const log = screen.getByRole('complementary', {
      name: 'Betriebsmeldungen',
    });
    expect(within(log).queryByRole('region', { name: /^Neu/ })).toBeNull();
    expect(
      within(log).getByRole('region', { name: 'Früher' }).textContent,
    ).toContain('Steh vor Signal Fw · Hs W');
  });
});
