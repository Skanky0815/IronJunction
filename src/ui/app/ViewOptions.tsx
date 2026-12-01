import { InterlockingMode } from '../InterlockingMode';
import type { AppCtx } from './derive';

function ViewToggle({
  label,
  text,
  checked,
  title,
  onToggle,
}: {
  label: string;
  text: string;
  checked: boolean;
  title?: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className="view-toggle"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      title={title}
      onClick={onToggle}
    >
      <span>{text}</span>
      <i className="toggle-track" aria-hidden="true">
        <i />
      </i>
    </button>
  );
}

function HoverToggles({ ctx }: { ctx: AppCtx }) {
  const v = ctx.ui.view;
  return (
    <>
      <ViewToggle
        label="Auswahlrahmen anzeigen"
        text="Auswahlrahmen · Stellwerke / Fahrzeuge"
        checked={v.showSelectionFrames}
        onToggle={() => v.setShowSelectionFrames(!v.showSelectionFrames)}
      />
      <ViewToggle
        label="Fahrstraßen bei Hover hervorheben"
        text="Fahrstraße bei Hover"
        checked={v.showRoutes}
        onToggle={() => v.setShowRoutes(!v.showRoutes)}
      />
      <ViewToggle
        label="Signale und Weichen bei Hover hervorheben"
        text="Signale / Weichen bei Hover"
        checked={v.showSignals}
        onToggle={() => v.setShowSignals(!v.showSignals)}
      />
    </>
  );
}

function MapToggles({ ctx }: { ctx: AppCtx }) {
  const v = ctx.ui.view;
  return (
    <>
      <ViewToggle
        label="Gleisnamen anzeigen"
        text="Gleisnamen"
        checked={v.showTrackNames}
        onToggle={() => v.setShowTrackNames(!v.showTrackNames)}
      />
      <ViewToggle
        label="Blockabschnitte und Signalmarker anzeigen"
        text="Blockabschnitte"
        checked={v.showBlocks}
        title="Blöcke, begrenzt durch Hauptsignale und Grenzzeichen: grün frei, gelb reserviert, rot besetzt. Querstriche markieren Signalstandorte."
        onToggle={() => v.setShowBlocks(!v.showBlocks)}
      />
      <ViewToggle
        label="Haltetafeln und Prellböcke anzeigen"
        text="Haltetafeln"
        checked={v.showStopMarkers}
        title="Halttafeln (H) am Bahnsteig, Rangierhalttafeln (Ra 10) und Prellböcke mit Haltscheibe (Sh 2)."
        onToggle={() => v.setShowStopMarkers(!v.showStopMarkers)}
      />
    </>
  );
}

function ViewOptionsHeader({ close }: { close: () => void }) {
  return (
    <header>
      <h2>Ansicht & Stellwerk</h2>
      <button autoFocus aria-label="Ansichtsoptionen schließen" onClick={close}>
        ×
      </button>
    </header>
  );
}

function ViewOptionsDialog({ ctx }: { ctx: AppCtx }) {
  const close = () => ctx.ui.panels.setOptionsOpen(false);
  return (
    <div
      className="view-options"
      id="view-options"
      role="dialog"
      aria-label="Ansicht & Stellwerk"
      onKeyDown={(e) => {
        if (e.key === 'Escape') close();
      }}
    >
      <ViewOptionsHeader close={close} />
      <InterlockingMode
        state={ctx.state}
        command={ctx.command}
        label="Stellwerksbedienung im Optionenfenster"
      />
      <div className="view-options-toggles">
        <HoverToggles ctx={ctx} />
        <MapToggles ctx={ctx} />
      </div>
      <p>
        Hervorhebungen gelten im ausgewählten Stellwerk beim Überfahren der
        jeweiligen Hebel und Fahrstraßenschalter.
      </p>
    </div>
  );
}

export function ViewOptions({ ctx }: { ctx: AppCtx }) {
  return (
    <>
      <button
        type="button"
        className="view-options-backdrop"
        aria-label="Optionen außerhalb schließen"
        tabIndex={-1}
        onClick={() => ctx.ui.panels.setOptionsOpen(false)}
      />
      <ViewOptionsDialog ctx={ctx} />
    </>
  );
}
