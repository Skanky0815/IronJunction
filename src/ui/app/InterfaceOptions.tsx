import { ViewToggle } from '../common/ViewToggle';
import type { AppCtx } from './derive';

export function InterfaceToggles({ ctx }: { ctx: AppCtx }) {
  const v = ctx.ui.view;
  return (
    <div className="view-options-toggles">
      <ViewToggle
        label="Dunkler Modus"
        text="Dunkler Modus"
        checked={v.darkMode}
        title="Dunkle Farben für Kopfzeile, Fenster, Inspektor und Meldungen. Tageslicht und Karte bleiben unverändert."
        onToggle={() => v.setDarkMode(!v.darkMode)}
      />
      <ViewToggle
        label="FPS anzeigen"
        text="FPS anzeigen"
        checked={v.showFps}
        title="F3 · Bildrate, Draw Calls, Dreiecke und ausgeblendete Modellgruppen auf der Karte und im Führerstand."
        onToggle={() => v.setShowFps(!v.showFps)}
      />
    </div>
  );
}
