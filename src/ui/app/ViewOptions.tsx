import { InterfaceToggles } from './InterfaceOptions';
import { ViewToggle } from '../common/ViewToggle';
import { VariantButtons } from '../common/VariantButtons';
import { TREE_DETAILS } from '../../rendering/trees/tree-detail-option';
import { AidsToggle } from './StartOptions';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Dialog } from '../common/Dialog';
import { Tabs } from '../common/Tabs';
import { InterlockingMode } from '../InterlockingMode';
import { KeyboardSettings } from '../keyboard/KeyboardSettings';
import type { AppCtx } from './derive';
import { VoiceOptions } from './VoiceOptions';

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
      <CouplerToggle ctx={ctx} />
      <MarkerToggles ctx={ctx} />
      <DebugToggle ctx={ctx} />
    </>
  );
}

function CouplerToggle({ ctx }: { ctx: AppCtx }) {
  const v = ctx.ui.view;
  return (
    <ViewToggle
      label="Kuppelstellen hervorheben"
      text="Kuppelstellen der ausgewählten Lok"
      checked={v.showCouplers}
      title="Grün: hier ankuppeln. Rot: hier trennen. Auch ausgeblendet bleiben die Kupplungen beim Überfahren klickbar."
      onToggle={() => v.setShowCouplers(!v.showCouplers)}
    />
  );
}

function MarkerToggles({ ctx }: { ctx: AppCtx }) {
  const v = ctx.ui.view;
  return (
    <>
      <ViewToggle
        label="Ladezonen anzeigen"
        text="Ladezonen"
        checked={v.showLoadingZones}
        onToggle={() => v.setShowLoadingZones(!v.showLoadingZones)}
      />
      <ViewToggle
        label="Betriebs- und Wartungsbereiche anzeigen"
        text="Betrieb und Wartung"
        checked={v.showTrackAreas}
        title="Blau: Ausziehgleise zwischen Rangiersignal und Rangierhalttafel. Violett: Wasserkran, Bekohlung und Werkstatt im Lokschuppen."
        onToggle={() => v.setShowTrackAreas(!v.showTrackAreas)}
      />
      <ViewToggle
        label="Blockabschnitte und Signalmarker anzeigen"
        text="Blockabschnitte"
        checked={v.showBlocks}
        title="Blöcke, begrenzt durch Hauptsignale und Grenzzeichen: grün frei, gelb reserviert, rot besetzt. Querstriche markieren Signalstandorte."
        onToggle={() => v.setShowBlocks(!v.showBlocks)}
      />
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

function GraphicsSection({ ctx }: { ctx: AppCtx }) {
  const v = ctx.ui.view;
  return (
    <OptionsSection title="Grafik">
      <div className="view-options-toggles">
        <ViewToggle
          label="Schatten anzeigen"
          text="Schatten"
          checked={v.shadows}
          title="Sonnenschatten von Gebäuden, Fahrzeugen und Anlagen, nachts Lampenlicht auf Fahrzeugen und Gebäuden, Dunst in der Ferne. Ausschalten entlastet schwächere Geräte; die Karte wird dabei neu aufgebaut."
          onToggle={() => v.setShadows(!v.shadows)}
        />
        <ViewToggle
          label="Dampf und Rauch anzeigen"
          text="Dampf und Rauch"
          checked={v.steam}
          title="Dampf und Rauch der Lokomotiven. Ausschalten entlastet schwächere Geräte und lässt die Karte bei stehenden Loks ruhen."
          onToggle={() => v.setSteam(!v.steam)}
        />
      </div>
      <TreeChoice ctx={ctx} />
    </OptionsSection>
  );
}

const TREE_LABELS = ['Flach', '3D nah', '3D weit'];

function TreeChoice({ ctx }: { ctx: AppCtx }) {
  const v = ctx.ui.view;
  return (
    <div className="options-choice">
      <span>Bäume</span>
      <VariantButtons
        label="Bäume"
        labels={TREE_LABELS}
        value={TREE_DETAILS.indexOf(v.trees)}
        onChange={(i) => v.setTrees(TREE_DETAILS[i])}
      />
      <p>
        3D-Bäume drehen sich mit der Kamera und werfen echte Schatten; „weit“
        nimmt auch den Waldrand dazu. Wirkt nur mit Schatten, sonst flach. Die
        Karte wird neu aufgebaut.
      </p>
    </div>
  );
}

function DisplaySections({ ctx }: { ctx: AppCtx }) {
  return (
    <>
      <OptionsSection title="Oberfläche">
        <InterfaceToggles ctx={ctx} />
      </OptionsSection>
      <GraphicsSection ctx={ctx} />
      <OptionsSection title="Karte">
        <AidsToggle ctx={ctx} />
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
      <VoiceOptions ctx={ctx} />
    </>
  );
}

const OPTION_TABS = [
  ['ansicht', 'Ansicht'],
  ['stellwerk', 'Stellwerk'],
  ['tastatur', 'Tastatur'],
] as const;
type OptionTab = (typeof OPTION_TABS)[number][0];

function OptionsContent({ ctx, tab }: { ctx: AppCtx; tab: OptionTab }) {
  if (tab === 'stellwerk')
    return (
      <div className="options-mode">
        <InterlockingMode
          state={ctx.state}
          command={ctx.command}
          label="Stellwerksbedienung"
        />
        <p>
          Manuell stellst du Weichen, Fahrstraßen und Signale selbst.
          Automatisch stellt das Stellwerk die Fahrwege für jeden Fahrauftrag.
          Ein Wechsel ist nur möglich, wenn keine Fahrstraße besteht.
        </p>
      </div>
    );
  if (tab === 'tastatur') return <KeyboardSettings />;
  return <DisplaySections ctx={ctx} />;
}

export function ViewOptions({ ctx }: { ctx: AppCtx }) {
  const [tab, setTab] = useState<OptionTab>('ansicht');
  return (
    <Dialog
      label="Optionen"
      title="Optionen"
      size="medium"
      className="view-options"
      onClose={() => ctx.ui.panels.setOptionsOpen(false)}
      toolbar={
        <Tabs
          label="Bereiche der Optionen"
          items={OPTION_TABS}
          value={tab}
          onChange={setTab}
        />
      }
    >
      <OptionsContent ctx={ctx} tab={tab} />
    </Dialog>
  );
}
