import { useRef } from 'react';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { act, fireEvent, screen, within } from '@testing-library/react';
import type { AppCtx } from '../../src/ui/app/derive';
import { useKeyboardShortcuts } from '../../src/ui/keyboard/useKeyboardShortcuts';
import { renderWithGame, Shell, openOptions, closeOptions } from './harness';
import { scenarios } from '../helpers/scenarios';

const offsetParent = Object.getOwnPropertyDescriptor(
  HTMLElement.prototype,
  'offsetParent',
);

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'offsetParent', {
    configurable: true,
    get() {
      return this.parentNode;
    },
  });
});

afterAll(() => {
  if (offsetParent)
    Object.defineProperty(HTMLElement.prototype, 'offsetParent', offsetParent);
});

beforeEach(() => window.localStorage.removeItem('ironjunction.keybindings'));

function KeyShell({ ctx }: { ctx: AppCtx }) {
  const ref = useRef<AppCtx | null>(null);
  ref.current = ctx;
  useKeyboardShortcuts(ref);
  return <Shell ctx={ctx} />;
}

function renderKeys() {
  return renderWithGame((ctx) => <KeyShell ctx={ctx} />);
}

function press(
  key: string,
  init: KeyboardEventInit = {},
  target: EventTarget = document.body,
) {
  act(() => {
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, ...init }),
    );
  });
}

function modeButton(name: string) {
  const details = document.querySelector<HTMLElement>('.vehicle-details')!;
  return within(details).getByRole('button', { name });
}

describe('Tastatur', () => {
  it('blendet mit M nur im Stellwerk den statischen Gleisplan ein und aus', () => {
    const game = renderKeys();
    const plan = () => screen.queryByRole('img', { name: /^Gleisplan / });
    press('m');
    expect(plan()).toBeNull();
    game.select({ kind: 'interlocking', id: 'Fw' });
    expect(plan()).toBeNull();
    const count = game.commands.length;
    press('m');
    expect(plan()?.getAttribute('aria-label')).toBe(
      'Gleisplan Falkenried West',
    );
    const ink = plan()?.innerHTML;
    press('m', { repeat: true });
    expect(game.commands).toHaveLength(count);
    game.run(1);
    expect(plan()?.innerHTML).toBe(ink);
    game.select({ kind: 'interlocking', id: 'Fo' });
    expect(plan()?.getAttribute('aria-label')).toBe('Gleisplan Falkenried Ost');
    press('m');
    expect(plan()).toBeNull();
    press('m');
    game.select(null);
    expect(plan()).toBeNull();
    game.select({ kind: 'interlocking', id: 'Fw' });
    expect(plan()).toBeNull();
  });

  it('uses the same locks as the buttons and ignores form fields and key repeat', () => {
    renderKeys();
    expect(modeButton('Rangierfahrt').getAttribute('aria-pressed')).toBe(
      'true',
    );
    press('t');
    expect(modeButton('Zugfahrt').getAttribute('aria-pressed')).toBe('true');
    openOptions();
    fireEvent.click(screen.getByRole('tab', { name: 'Stellwerk' }));
    press('t', {}, screen.getByLabelText('Stellwerksbedienung'));
    closeOptions();
    expect(modeButton('Zugfahrt').getAttribute('aria-pressed')).toBe('true');
    press('t', { repeat: true });
    expect(modeButton('Zugfahrt').getAttribute('aria-pressed')).toBe('true');
    press('t');
    expect(modeButton('Rangierfahrt').getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(modeButton('Rangierfahrt').getAttribute('aria-keyshortcuts')).toBe(
      'T',
    );
  });

  it('reverses the selected locomotive without an inspector button', () => {
    const game = renderKeys();
    press('r');
    expect(game.commands.at(-1)).toEqual({ type: 'reverse', consistId: 'c1' });
    expect(document.querySelector('[data-shortcut="reverse"]')).toBeNull();
  });

  it('couples at the touching end without an inspector button', () => {
    const game = renderWithGame(
      (ctx) => <KeyShell ctx={ctx} />,
      scenarios.t3BeforeWagonsOnGl2(),
    );
    press('k');
    game.run(60);
    expect(
      game.latest.state.consists.find((c) => c.id === 'c1')?.vehicleIds,
    ).toHaveLength(4);
    expect(document.querySelector('[data-shortcut="couple"]')).toBeNull();
  });

  it('keeps blocked actions blocked via keyboard', () => {
    const game = renderKeys();
    game.send({ type: 'interlockingMode', mode: 'automatic' });
    press('z');
    expect(modeButton('Ziel auf der Karte wählen')).toBeTruthy();
    press('Escape');
    expect(modeButton('Fahrziel setzen')).toBeTruthy();
    game.send({
      type: 'driveTo',
      consistId: 'c1',
      edgeId: 'g1',
      distance: 400,
    });
    expect(document.querySelector('[data-shortcut="reverse"]')).toBeNull();
    const events = game.latest.state.events.length;
    press('r');
    press('k');
    expect(game.commands.some((c) => c.type === 'couple')).toBe(false);
    expect(game.latest.state.events.length).toBe(events);
    expect(game.commands.some((c) => c.type === 'reverse')).toBe(false);
    press('h');
    expect(game.commands.at(-1)?.type).toBe('stop');
  });

  it('switches interlocking boxes in context and follows a rebound key', () => {
    renderKeys();
    press('b');
    expect(
      screen.getByRole('heading', { name: 'Falkenried West' }),
    ).toBeTruthy();
    press('q');
    press('e');
    expect(
      screen.getByRole('heading', { name: 'Falkenried West' }),
    ).toBeTruthy();
    press('x');
    expect(
      screen.queryByRole('heading', { name: 'Falkenried West' }),
    ).toBeNull();
    press('Escape');
    openOptions();
    fireEvent.click(screen.getByRole('tab', { name: 'Tastatur' }));
    const chapter = screen.getByTestId('keyboard-settings');
    fireEvent.click(within(chapter).getByText('Lok ausgewählt'));
    fireEvent.click(
      within(chapter).getByRole('button', {
        name: 'Taste für Rangier- / Zugfahrt umschalten ändern',
      }),
    );
    press('y');
    expect(chapter.querySelector('[data-action="mode"] kbd')?.textContent).toBe(
      'Y',
    );
    closeOptions();
    press('n');
    press('t');
    expect(modeButton('Rangierfahrt').getAttribute('aria-pressed')).toBe(
      'true',
    );
    press('y');
    expect(modeButton('Zugfahrt').getAttribute('aria-pressed')).toBe('true');
  });

  it('öffnet mit Escape kein Menü, schließt ein offenes Pausenmenü aber', () => {
    const game = renderKeys();
    act(() => game.latest.ctx!.ui.select(null));
    press('Escape');
    expect(screen.queryByRole('dialog', { name: 'Pausenmenü' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Menü' }));
    expect(game.latest.state.paused).toBe(true);
    press('t');
    expect(screen.getByRole('dialog', { name: 'Pausenmenü' })).toBeTruthy();
    press('Escape');
    expect(screen.queryByRole('dialog', { name: 'Pausenmenü' })).toBeNull();
    expect(game.latest.state.paused).toBe(false);
  });
});
