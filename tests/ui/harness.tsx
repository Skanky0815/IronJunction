import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import type { Command, GameState, Selection } from '../../src/shared/types';
import type { MapControls } from '../../src/rendering/WorldView';
import { applyCommand, tick } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { deriveSelection, type AppCtx } from '../../src/ui/app/derive';
import { useAppUi } from '../../src/ui/app/useAppUi';
import { AppHeader } from '../../src/ui/app/AppHeader';
import { AppOverlays } from '../../src/ui/app/AppOverlays';
import { JumpBar } from '../../src/ui/jump/JumpBar';
import { Inspector } from '../../src/ui/app/Inspector';
import { inspectorVisible } from '../../src/ui/app/Workspace';

class QuietResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  for (const key of [
    'showCouplers',
    'showRoutes',
    'showSignals',
    'showTrackNames',
    'showSelectionFrames',
    'showBlocks',
    'showJourneyTargets',
    'showLoadingZones',
    'showTrackAreas',
    'debug',
  ])
    window.localStorage.removeItem(`ironjunction.${key}`);
  window.localStorage.setItem('ironjunction.startMenu', 'false');
  globalThis.ResizeObserver ??= QuietResizeObserver;
});
afterEach(cleanup);

type Live = {
  state: GameState;
  ctx: AppCtx | null;
  set: (update: (s: GameState) => GameState) => void;
};

function step(state: GameState, command: Command) {
  const next = structuredClone(state);
  applyCommand(next, command);
  return next;
}

export function renderWithGame(
  view: (ctx: AppCtx) => ReactNode,
  initial: GameState = createWorld(),
  selected: string | null = 'lok-01',
) {
  const commands: Command[] = [];
  const latest: Live = { state: initial, ctx: null, set: () => {} };
  function Harness() {
    const [state, setState] = useState(initial);
    const ui = useAppUi(state);
    const controls = useRef<MapControls | null>({
      focus() {},
      settle() {},
    } as unknown as MapControls);
    const command = (c: Command) => {
      commands.push(c);
      setState((prev) => step(prev, c));
    };
    const sel = deriveSelection(state, ui.nav.selection);
    const ctx: AppCtx = {
      state,
      command,
      controls,
      ui,
      sel,
      restore: setState,
    };
    Object.assign(latest, { state, ctx, set: setState });
    return <>{view(ctx)}</>;
  }
  const result = render(<Harness />);
  const select = (selection: Selection) =>
    act(() => latest.ctx!.ui.select(selection));
  if (selected) select({ kind: 'vehicle', id: selected });
  const run = (seconds: number) =>
    act(() =>
      latest.set((prev) => {
        const next = structuredClone(prev);
        for (let i = 0; i < seconds * 20; i++) tick(next);
        return next;
      }),
    );
  const send = (c: Command) => act(() => latest.ctx!.command(c));
  return { ...result, commands, latest, select, run, send };
}

export function Shell({ ctx }: { ctx: AppCtx }) {
  return (
    <>
      <AppHeader ctx={ctx} />
      <JumpBar ctx={ctx} />
      {inspectorVisible(ctx) && <Inspector ctx={ctx} />}
      <AppOverlays ctx={ctx} error="" />
    </>
  );
}

export function renderShell(initial?: GameState, selected?: string | null) {
  return renderWithGame((ctx) => <Shell ctx={ctx} />, initial, selected);
}

export function openNeighbour(name: string) {
  fireEvent.click(screen.getByRole('button', { name: 'Streckenübersicht' }));
  fireEvent.click(screen.getByRole('button', { name: `Bahnhof ${name}` }));
  return screen.getByRole('region', { name: 'Details' });
}

export function openOptions() {
  fireEvent.click(screen.getByRole('button', { name: 'Menü' }));
  fireEvent.click(screen.getByRole('button', { name: 'Optionen' }));
}

export function closeOptions() {
  fireEvent.click(screen.getByRole('button', { name: 'Optionen schließen' }));
  fireEvent.click(screen.getByRole('button', { name: 'Fortsetzen' }));
}
