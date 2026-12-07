import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderWithGame, Shell } from './harness';
import { RadioToasts } from '../../src/ui/radio/RadioToasts';

beforeEach(() =>
  window.localStorage.removeItem('ironjunction.radioCategories'),
);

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
    expect(toasts.textContent).toContain('„Stehe vor Signal SpW');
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
    expect(log.textContent).toContain('Stehe vor Signal SpW');
    fireEvent.click(within(log).getByRole('button', { name: 'Lokführer' }));
    expect(log.textContent).not.toContain('Stehe vor Signal SpW');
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
});
