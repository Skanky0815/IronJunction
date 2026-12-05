import { useRef } from 'react';
import { TrainFront } from 'lucide-react';
import { useSimulation } from '../application/useSimulation';
import type { MapControls } from '../rendering/WorldView';
import { useAppUi } from './app/useAppUi';
import { deriveSelection } from './app/derive';
import type { AppCtx } from './app/derive';
import { useKeyboardShortcuts } from './keyboard/useKeyboardShortcuts';
import { AppHeader } from './app/AppHeader';
import { Workspace } from './app/Workspace';
import { AppOverlays } from './app/AppOverlays';

export function App() {
  const { state, error, command, restore } = useSimulation();
  const ui = useAppUi();
  const controls = useRef<MapControls | null>(null);
  const keyboard = useRef<AppCtx | null>(null);
  useKeyboardShortcuts(keyboard);
  if (!state) return <AppLoading error={error} />;
  const sel = deriveSelection(state, ui.nav.selection);
  const ctx: AppCtx = { state, command, controls, ui, sel, restore };
  keyboard.current = ctx;
  return (
    <div className="app-shell">
      <AppHeader ctx={ctx} />
      <LegalLinks />
      <Workspace ctx={ctx} />
      <AppOverlays ctx={ctx} error={error} />
    </div>
  );
}

function AppLoading({ error }: { error: string | null }) {
  return (
    <div className="loading">
      <TrainFront size={36} />
      <h1>Rail &amp; Freight</h1>
      <p>{error || 'Betriebsstelle wird vorbereitet …'}</p>
      <LegalLinks />
    </div>
  );
}
function LegalLinks() {
  return (
    <nav className="legal-links" aria-label="Rechtliches">
      <a href="./impressum.html" target="_blank" rel="noopener">
        Impressum
      </a>
      <a href="./datenschutz.html" target="_blank" rel="noopener">
        Datenschutz
      </a>
    </nav>
  );
}
