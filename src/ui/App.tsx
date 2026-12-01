import { useRef } from 'react';
import { TrainFront } from 'lucide-react';
import { useSimulation } from '../application/useSimulation';
import type { MapControls } from '../rendering/WorldView';
import { useAppUi } from './app/useAppUi';
import { deriveSelection } from './app/derive';
import type { AppCtx } from './app/derive';
import { useKeyboardShortcuts } from './keyboard/useKeyboardShortcuts';
import { AppHeader } from './app/AppHeader';
import { OperationBar } from './app/OperationBar';
import { Workspace } from './app/Workspace';
import { AppOverlays } from './app/AppOverlays';

export function App() {
  const { state, error, command, restore } = useSimulation();
  const ui = useAppUi();
  const controls = useRef<MapControls | null>(null);
  const keyboard = useRef<AppCtx | null>(null);
  useKeyboardShortcuts(keyboard);
  if (!state)
    return (
      <div className="loading">
        <TrainFront size={36} />
        <h1>Rail & Freight</h1>
        <p>{error || 'Betriebsstelle wird vorbereitet …'}</p>
      </div>
    );
  const sel = deriveSelection(state, ui.nav.selection);
  const ctx: AppCtx = { state, command, controls, ui, sel };
  keyboard.current = ctx;
  return (
    <div className="app-shell">
      <AppHeader ctx={ctx} restore={restore} />
      <OperationBar ctx={ctx} />
      <Workspace ctx={ctx} />
      <AppOverlays ctx={ctx} error={error} />
    </div>
  );
}
