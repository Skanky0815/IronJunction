import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { InterlockingMode } from '../InterlockingMode';
import { KeyboardSettings } from '../keyboard/KeyboardSettings';
import type { AppCtx } from './derive';
import { SaveActions } from './SaveActions';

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
        label="Fahrtziel der Lok anzeigen"
        text="Zielmarker der ausgewählten Lok"
        checked={v.showJourneyTargets}
        onToggle={() => v.setShowJourneyTargets(!v.showJourneyTargets)}
      />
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
      <DebugToggle ctx={ctx} />
    </>
  );
}

function DebugToggle({ ctx }: { ctx: AppCtx }) {
  const p = ctx.ui.panels;
  return (
    <ViewToggle
      label="Gleisbelegung anzeigen"
      text="Gleisbelegung (Fahrzeugabschnitte)"
      checked={p.debug}
      onToggle={() => p.setDebug(!p.debug)}
    />
  );
}

function OptionsSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="options-section" aria-label={title}>
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function OptionsHeader({ close }: { close: () => void }) {
  return (
    <header>
      <h2>Optionen</h2>
      <button
        autoFocus
        className="icon-button"
        data-shortcut="close"
        aria-keyshortcuts="Escape"
        aria-label="Optionen schließen"
        onClick={close}
      >
        <X size={20} />
      </button>
    </header>
  );
}

function DisplaySections({ ctx }: { ctx: AppCtx }) {
  return (
    <>
      <OptionsSection title="Karte">
        <div className="view-options-toggles">
          <MapToggles ctx={ctx} />
        </div>
      </OptionsSection>
      <OptionsSection title="Hervorhebung bei Hover">
        <div className="view-options-toggles">
          <HoverToggles ctx={ctx} />
        </div>
        <p>
          Hervorhebungen gelten im ausgewählten Stellwerk beim Überfahren der
          jeweiligen Hebel und Fahrstraßenschalter.
        </p>
      </OptionsSection>
    </>
  );
}

function OptionsBody({ ctx }: { ctx: AppCtx }) {
  return (
    <div className="options-body">
      <OptionsSection title="Spielstand">
        <SaveActions ctx={ctx} />
      </OptionsSection>
      <OptionsSection title="Stellwerk">
        <InterlockingMode
          state={ctx.state}
          command={ctx.command}
          label="Stellwerksbedienung"
        />
      </OptionsSection>
      <DisplaySections ctx={ctx} />
      <OptionsSection title="Tastatur">
        <KeyboardSettings />
      </OptionsSection>
    </div>
  );
}

export function ViewOptions({ ctx }: { ctx: AppCtx }) {
  const close = () => ctx.ui.panels.setOptionsOpen(false);
  return (
    <div className="modal-backdrop" onClick={close}>
      <section
        className="view-options"
        id="view-options"
        role="dialog"
        aria-modal="true"
        aria-label="Optionen"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Escape') close();
        }}
      >
        <OptionsHeader close={close} />
        <OptionsBody ctx={ctx} />
      </section>
    </div>
  );
}
