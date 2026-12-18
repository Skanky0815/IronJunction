import { BrandPlaque } from './common/BrandPlaque';
import { previewRegion } from './app/regions';
import { RegionPreview } from '../review/RegionPreview';
import { useRef } from 'react';
import { useSimulation } from '../application/useSimulation';
import type { MapControls } from '../rendering/WorldView';
import { useAppUi } from './app/useAppUi';
import { deriveSelection } from './app/derive';
import type { AppCtx } from './app/derive';
import { useKeyboardShortcuts } from './keyboard/useKeyboardShortcuts';
import { AppHeader } from './app/AppHeader';
import { Workspace } from './app/Workspace';
import { AppOverlays } from './app/AppOverlays';

const showRegions = import.meta.env.DEV && !!previewRegion();

export function App() {
  const sim = useSimulation();
  return <StationApp key={sim.state?.district?.station ?? 'local'} sim={sim} />;
}
function StationApp({ sim }: { sim: ReturnType<typeof useSimulation> }) {
  const { state, error } = sim;
  const ui = useAppUi();
  const controls = useRef<MapControls | null>(null);
  const keyboard = useRef<AppCtx | null>(null);
  useKeyboardShortcuts(keyboard);
  if (!state) return <AppLoading error={error} />;
  const sel = deriveSelection(state, ui.nav.selection);
  const ctx: AppCtx = { ...sim, state, controls, ui, sel };
  keyboard.current = ctx;
  const content = (
    <>
      <AppHeader ctx={ctx} />
      <LegalLinks />
      <Workspace ctx={ctx} />
      <AppOverlays ctx={ctx} error={error} />
    </>
  );
  return (
    <div className="app-shell">
      {showRegions ? (
        <RegionPreview view={ui.view}>{content}</RegionPreview>
      ) : (
        content
      )}
    </div>
  );
}

function AppLoading({ error }: { error: string | null }) {
  return (
    <div className="loading">
      <h1>
        <BrandPlaque />
      </h1>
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
