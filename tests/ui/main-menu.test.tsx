import { stationLevels } from '../../src/levels/catalog';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import * as persistence from '../../src/persistence/save';
import { createWorld } from '../../src/simulation/world';
import { renderShell } from './harness';

const POSE = { x: 10, y: 20, scale: 4, rotation: 1, elevation: 0.8 };

function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
}

function coldStart() {
  window.localStorage.setItem('ironjunction.startMenu', 'true');
  const game = renderShell(createWorld(), null);
  const setPose = vi.fn(),
    pose = vi.fn(() => POSE),
    follow = vi.fn();
  game.latest.ctx!.controls.current = { setPose, pose, follow } as never;
  return { game, setPose };
}

afterEach(() => vi.restoreAllMocks());

describe('Hauptmenü', () => {
  it('startet im Menü und begrüßt beim neuen Spiel mit Albrecht statt dem Handbuch', () => {
    const { game } = coldStart();
    expect(screen.getByRole('dialog', { name: 'Hauptmenü' })).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Dampf und Eisen' }),
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Speichern' })).toBeNull();
    click('Neues Spiel');
    click('Falkenried starten');
    expect(screen.getByRole('status', { name: 'Ladebildschirm' })).toBeTruthy();
    act(() => game.latest.ctx!.ui.panels.mapLoaded(true));
    expect(screen.queryByRole('status', { name: 'Ladebildschirm' })).toBeNull();
    const welcome = screen.getByRole('dialog', { name: 'Begrüßung' });
    expect(welcome.textContent).toContain('Albrecht von Hagen');
    expect(welcome.textContent).toContain('Willkommen in Falkenried.');
    expect(screen.queryByRole('dialog', { name: 'Handbuch' })).toBeNull();
    click('Dienst antreten');
    expect(screen.queryByRole('dialog', { name: 'Begrüßung' })).toBeNull();
    expect(document.querySelector('.topbar')?.textContent).not.toMatch(
      /RAIL|FREIGHT/,
    );
    expect(screen.getByRole('button', { name: 'Menü' })).toBeTruthy();
  });

  it('öffnet das Handbuch aus dem Menü und kehrt danach ins Menü zurück', () => {
    coldStart();
    const menu = screen.getByRole('dialog', { name: 'Hauptmenü' });
    fireEvent.click(within(menu).getByRole('button', { name: 'Handbuch' }));
    expect(screen.getByRole('dialog', { name: 'Handbuch' })).toBeTruthy();
    click('Handbuch schließen');
    expect(screen.queryByRole('dialog', { name: 'Handbuch' })).toBeNull();
    expect(screen.getByRole('dialog', { name: 'Hauptmenü' })).toBeTruthy();
  });

  it('zeigt bei einem neuen Spiel Tutorial und freie Übung auf der Kleinwalde-Karte', () => {
    coldStart();
    click('Neues Spiel');
    const picker = screen.getByRole('dialog', { name: 'Stationsauswahl' });
    const titles = within(picker)
      .getAllByRole('heading', { level: 3 })
      .map((h) => h.textContent);
    expect(titles).toEqual(
      [...stationLevels]
        .sort((a, b) => a.menu.order - b.menu.order)
        .map((level) => level.menu.title),
    );
    expect(titles.slice(0, 3)).toEqual([
      'Kleinwalde · Endbahnhof',
      'Falkenried · Rangierbahnhof',
      'Westhafen · Hafenbahn',
    ]);
    expect(document.activeElement).toBe(
      within(picker).getByRole('button', { name: 'Tutorial starten' }),
    );
    click('Zurück');
    expect(screen.getByRole('dialog', { name: 'Hauptmenü' })).toBeTruthy();
  });

  it('speichert mit Kamerapose und lädt ohne Begrüßung mit derselben Ansicht', async () => {
    const save = vi.spyOn(persistence, 'saveGame').mockResolvedValue();
    vi.spyOn(persistence, 'hasSavedGame').mockResolvedValue(true);
    vi.spyOn(persistence, 'loadGame').mockResolvedValue({
      state: createWorld(),
      camera: POSE,
    });
    const { game, setPose } = coldStart();
    act(() => game.latest.ctx!.ui.panels.mapLoaded(true));
    click('Neues Spiel');
    click('Falkenried starten');
    click('Dienst antreten');
    click('Menü');
    click('Speichern');
    await waitFor(() =>
      expect(save).toHaveBeenCalledWith(
        expect.objectContaining({
          time: game.latest.state.time,
          paused: false,
        }),
        POSE,
      ),
    );
    await screen.findByText('Spielstand gespeichert.');
    await waitFor(() =>
      expect(
        (screen.getByRole('button', { name: 'Laden' }) as HTMLButtonElement)
          .disabled,
      ).toBe(false),
    );
    click('Laden');
    await waitFor(() => expect(setPose).toHaveBeenCalledWith(POSE));
    expect(screen.queryByRole('dialog', { name: 'Pausenmenü' })).toBeNull();
    expect(screen.queryByRole('dialog', { name: 'Begrüßung' })).toBeNull();
    expect(document.querySelector('.topbar')?.textContent).not.toMatch(
      /RAIL|FREIGHT/,
    );
  });

  it('warnt vor ungespeicherten Änderungen und bleibt bei Ladefehlern im Menü', async () => {
    vi.spyOn(persistence, 'hasSavedGame').mockResolvedValue(true);
    vi.spyOn(persistence, 'loadGame').mockRejectedValue(
      Error('Spielstand v80 wird nicht unterstützt (aktuell v81).'),
    );
    const { game } = coldStart();
    act(() => game.latest.ctx!.ui.panels.mapLoaded(true));
    click('Neues Spiel');
    click('Falkenried starten');
    click('Dienst antreten');
    game.run(30);
    click('Menü');
    await waitFor(() =>
      expect(
        (screen.getByRole('button', { name: 'Laden' }) as HTMLButtonElement)
          .disabled,
      ).toBe(false),
    );
    click('Laden');
    expect(
      screen.getByRole('alertdialog', { name: 'Ungespeicherte Änderungen' }),
    ).toBeTruthy();
    click('Trotzdem fortfahren');
    await screen.findByText(/wird nicht unterstützt/);
    expect(screen.getByRole('dialog', { name: 'Pausenmenü' })).toBeTruthy();
  });
});

it.each(['start', 'pause'] as const)(
  'returns from the viewing catalogue to the same %s menu without changing the game',
  (mode) => {
    const game = mode === 'start' ? coldStart().game : renderShell();
    if (mode === 'pause') click('Menü');
    const label = mode === 'start' ? 'Hauptmenü' : 'Pausenmenü';
    const menu = screen.getByRole('dialog', { name: label });
    const button = within(menu).getByRole('button', {
      name: 'Fahrzeugkatalog',
    });
    button.focus();
    const state = structuredClone(game.latest.state);
    const commands = game.commands.length;
    fireEvent.click(button);
    const catalogue = screen.getByRole('dialog', { name: 'Fahrzeugkatalog' });
    expect(screen.queryByRole('dialog', { name: label })).toBeNull();
    expect(
      within(catalogue).queryByRole('button', { name: /kaufen|bestellen/i }),
    ).toBeNull();
    click('Fahrzeugkatalog schließen');
    expect(screen.getByRole('dialog', { name: label })).toBe(menu);
    expect(document.activeElement).toBe(button);
    expect(game.commands).toHaveLength(commands);
    expect(game.latest.state).toEqual(state);
  },
);
