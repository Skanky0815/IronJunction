import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderWithGame, Shell } from './harness';
import { RadioToasts } from '../../src/ui/radio/RadioToasts';

beforeEach(() => {
  window.localStorage.removeItem('ironjunction.radioCategories');
  window.localStorage.removeItem('ironjunction.regionalVoice');
});

function renderRadio() {
  return renderWithGame((ctx) => (
    <>
      <Shell ctx={ctx} />
      <RadioToasts ctx={ctx} />
    </>
  ));
}

function haltAtSpW(game: ReturnType<typeof renderRadio>) {
  game.send({ type: 'lockDetectedRoute', signalId: 'SpW' });
  game.send({ type: 'driveTo', consistId: 'c1', edgeId: 'g1', distance: 300 });
  game.run(240);
}

describe('Funk', () => {
  it('zeigt beim Start keine alten Meldungen und kein ungelesenes Funkzeichen', () => {
    renderRadio();
    expect(screen.queryByRole('region', { name: 'Funkmeldungen' })).toBeNull();
    expect(
      screen.getByRole('button', { name: 'Funkprotokoll öffnen' }),
    ).toBeTruthy();
  });

  it('blendet den Halt vor einem Signal ein und springt zu Lok und Stellwerk', () => {
    const game = renderRadio();
    haltAtSpW(game);
    const toasts = screen.getByRole('region', { name: 'Funkmeldungen' });
    expect(toasts.textContent).toContain(
      '„Steh vor Signal SpW. Dit Ziel hab ick mir jemerkt.“',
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
        name: 'Funkprotokoll öffnen, 1 neue Meldungen',
      }),
    );
    const log = screen.getByRole('complementary', { name: 'Funkprotokoll' });
    expect(within(log).getByRole('region', { name: 'Neu · 1' })).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Funkmeldungen' })).toBeNull();
    expect(log.textContent).toContain('Steh vor Signal SpW');
    fireEvent.click(within(log).getByRole('button', { name: 'Lokführer' }));
    expect(log.textContent).not.toContain('Steh vor Signal SpW');
    fireEvent.click(
      within(log).getByRole('button', { name: 'Protokoll schließen' }),
    );
    expect(
      screen.getByRole('button', { name: 'Funkprotokoll öffnen' }),
    ).toBeTruthy();
  });

  it('blendet allgemeine Betriebsmeldungen zunächst aus und merkt sich die Auswahl', () => {
    const game = renderRadio();
    haltAtSpW(game);
    const open = () =>
      fireEvent.click(
        screen.getByRole('button', { name: /^Funkprotokoll öffnen/ }),
      );
    const close = () =>
      fireEvent.click(
        screen.getByRole('button', { name: 'Protokoll schließen' }),
      );
    open();
    const log = () =>
      screen.getByRole('complementary', { name: 'Funkprotokoll' });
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
    const toasts = () => screen.getByRole('region', { name: 'Funkmeldungen' });
    expect(toasts().textContent).toContain(
      '„Ick fang jetzt an, Ziel: Gleis 5.“',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Optionen' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Ansicht' }));
    fireEvent.click(
      screen.getByRole('switch', { name: 'Regionale Sprachfärbung im Funk' }),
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
    const toasts = screen.getByRole('region', { name: 'Funkmeldungen' });
    fireEvent.click(within(toasts).getByRole('button', { name: 'Zur Lok' }));
    expect(
      screen.getByRole('button', { name: 'Funkprotokoll öffnen' }),
    ).toBeTruthy();
    fireEvent.click(
      within(toasts).getByRole('button', { name: 'Meldung schließen' }),
    );
    expect(screen.queryByRole('region', { name: 'Funkmeldungen' })).toBeNull();
    fireEvent.click(
      screen.getByRole('button', { name: 'Funkprotokoll öffnen' }),
    );
    const log = screen.getByRole('complementary', { name: 'Funkprotokoll' });
    expect(within(log).queryByRole('region', { name: /^Neu/ })).toBeNull();
    expect(
      within(log).getByRole('region', { name: 'Früher' }).textContent,
    ).toContain('Steh vor Signal SpW');
  });
});
