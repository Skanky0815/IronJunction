import { afterEach, describe, expect, it } from 'vitest';
import { act, fireEvent, screen } from '@testing-library/react';
import { renderWithGame, Shell } from './harness';
import { PauseHint } from '../../src/ui/app/PauseHint';
import { MapOverlays } from '../../src/ui/app/MapOverlays';
import { createWorld } from '../../src/simulation/world';

function renderGame(paused: boolean, loaded = true) {
  const s = createWorld();
  s.paused = paused;
  const game = renderWithGame(
    (ctx) => (
      <>
        <Shell ctx={ctx} />
        <PauseHint ctx={ctx} />
      </>
    ),
    s,
  );
  if (loaded) act(() => game.latest.ctx!.ui.panels.mapLoaded(paused));
  return game;
}

function setHidden(hidden: boolean) {
  Object.defineProperty(document, 'hidden', {
    configurable: true,
    get: () => hidden,
  });
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
}

afterEach(() => setHidden(false));

const hint = () => screen.queryByRole('status', { name: 'Spiel pausiert' });

describe('Pause', () => {
  it('zeigt beim pausierten Start einen Hinweis, der nach dem Fortsetzen verschwindet', () => {
    const game = renderGame(true);
    expect(hint()?.textContent).toContain('Das Spiel startet pausiert.');
    expect(hint()?.textContent).toContain('Taste Leertaste');
    fireEvent.click(screen.getByRole('button', { name: 'Fortsetzen' }));
    expect(game.latest.state.paused).toBe(false);
    expect(hint()).toBeNull();
  });

  it('zeigt bei laufendem Start keinen Pausenhinweis', () => {
    renderGame(false);
    expect(hint()).toBeNull();
  });

  it('wartet mit dem Hinweis, bis der Ladebildschirm verschwunden ist', () => {
    const game = renderGame(true, false);
    expect(hint()).toBeNull();
    act(() => game.latest.ctx!.ui.panels.mapLoaded(true));
    expect(hint()?.textContent).toContain('Das Spiel startet pausiert.');
  });

  it('zeigt den Hinweis bei jeder Pause, auch wenn der Spieler selbst pausiert', () => {
    const game = renderGame(false);
    fireEvent.click(
      screen.getByRole('button', { name: 'Simulation pausieren' }),
    );
    expect(game.latest.state.paused).toBe(true);
    expect(hint()?.textContent).toContain('Die Simulation steht still.');
    fireEvent.click(screen.getByRole('button', { name: 'Fortsetzen' }));
    expect(hint()).toBeNull();
  });

  it('pausiert beim Öffnen des Menüs und läuft erst mit Fortsetzen weiter', () => {
    const game = renderGame(false);
    fireEvent.click(screen.getByRole('button', { name: 'Menü' }));
    expect(game.latest.state.paused).toBe(true);
    expect(hint()).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Optionen' }));
    fireEvent.click(screen.getByRole('button', { name: 'Optionen schließen' }));
    expect(screen.getByRole('dialog', { name: 'Pausenmenü' })).toBeTruthy();
    const time = game.latest.state.time;
    game.run(10);
    expect(game.latest.state.time).toBe(time);
    fireEvent.click(screen.getByRole('button', { name: 'Fortsetzen' }));
    expect(game.latest.state.paused).toBe(false);
  });

  it('pausiert, wenn der Tab in den Hintergrund wechselt', () => {
    const game = renderGame(false);
    setHidden(true);
    expect(game.latest.state.paused).toBe(true);
    setHidden(false);
    expect(game.latest.state.paused).toBe(true);
    expect(hint()?.textContent).toContain('Hintergrund');
  });

  it('lässt ein bereits pausiertes Spiel bei beiden Auslösern pausiert', () => {
    const game = renderGame(true);
    setHidden(true);
    fireEvent.click(screen.getByRole('button', { name: 'Menü' }));
    fireEvent.click(screen.getByRole('button', { name: 'Fortsetzen' }));
    expect(game.latest.state.paused).toBe(true);
    expect(game.commands.filter((c) => c.type === 'pause')).toHaveLength(0);
  });

  it('zeigt im laufenden Betrieb keine Statuszeile und pausiert nur den Hinweis', () => {
    for (const paused of [false, true]) {
      const s = createWorld();
      s.paused = paused;
      const game = renderWithGame((ctx) => <MapOverlays ctx={ctx} />, s);
      act(() => game.latest.ctx!.ui.panels.mapLoaded(paused));
      expect(document.body.textContent).not.toMatch(
        /Fahrten? aktiv|Betrieb läuft/,
      );
      expect(!!hint()).toBe(paused);
      game.unmount();
    }
  });
});
