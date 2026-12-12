import { OptionsSection } from './OptionsSection';
import { MapAidOptions } from './MapAidOptions';
import { InterfaceToggles } from './InterfaceOptions';
import { ViewToggle } from '../common/ViewToggle';
import { VariantButtons } from '../common/VariantButtons';
import { TREE_DETAILS } from '../../rendering/trees/tree-detail-option';
import { useState } from 'react';
import { Dialog } from '../common/Dialog';
import { Tabs } from '../common/Tabs';
import { InterlockingMode } from '../InterlockingMode';
import { KeyboardSettings } from '../keyboard/KeyboardSettings';
import type { AppCtx } from './derive';
import { VoiceOptions } from './VoiceOptions';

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
      <VoiceOptions ctx={ctx} />
    </>
  );
}

const OPTION_TABS = [
  ['ansicht', 'Ansicht'],
  ['karte', 'Karte & Hilfen'],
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
  if (tab === 'karte') return <MapAidOptions ctx={ctx} />;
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
