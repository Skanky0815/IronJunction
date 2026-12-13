import { ViewToggle } from '../common/ViewToggle';
import type { AppCtx } from './derive';
import { AidsToggle } from './AidsToggle';
import { OptionsSection } from './OptionsSection';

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
        title="Blau: Ausziehgleise zwischen Rangiersignal und Rangierhalttafel. Violett: Rauchkammerplatz auf Bw-Gleis 4 und beide Schuppenstände."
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

export function MapAidOptions({ ctx }: { ctx: AppCtx }) {
  return (
    <>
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
    </>
  );
}
