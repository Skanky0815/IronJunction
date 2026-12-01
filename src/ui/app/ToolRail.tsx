import {
  ArrowLeft,
  CircleHelp,
  Flag,
  GitBranch,
  Layers,
  LocateFixed,
  MousePointer2,
  Navigation,
  Settings2,
} from 'lucide-react';
import type { AppCtx } from './derive';

function ModeTools({ ctx }: { ctx: AppCtx }) {
  const { mode, setMode } = ctx.ui.nav;
  const { powered, handling, consist, reservation } = ctx.sel;
  return (
    <>
      <button
        className={mode === 'select' ? 'tool active' : 'tool'}
        title="Auswählen"
        aria-label="Auswählen"
        onClick={() => setMode('select')}
      >
        <MousePointer2 size={20} />
      </button>
      <button
        className={mode === 'route' ? 'tool active' : 'tool'}
        title="Fahrziel setzen"
        aria-label="Fahrziel setzen"
        disabled={
          !powered || handling || consist?.target !== null || !!reservation
        }
        onClick={() => setMode(mode === 'route' ? 'select' : 'route')}
      >
        <Navigation size={20} />
      </button>
    </>
  );
}

function SelectTools({ ctx }: { ctx: AppCtx }) {
  return (
    <>
      <button
        className="tool"
        title="Weichenübersicht"
        aria-label="Weichenübersicht"
        onClick={() => {
          ctx.ui.select({ kind: 'switch', id: 'W01' });
        }}
      >
        <GitBranch size={21} />
      </button>
      <button
        className="tool"
        title="Signale anzeigen"
        aria-label="Signale anzeigen"
        onClick={() => ctx.ui.select({ kind: 'signal', id: 'A' })}
      >
        <Flag size={21} />
      </button>
    </>
  );
}

function ViewTools({ ctx }: { ctx: AppCtx }) {
  const { panels } = ctx.ui;
  return (
    <>
      <button
        className={panels.debug ? 'tool active' : 'tool'}
        title="Gleisbelegung anzeigen"
        aria-label="Gleisbelegung anzeigen"
        onClick={() => panels.setDebug(!panels.debug)}
      >
        <Layers size={20} />
      </button>
      <button
        className={`tool options-button ${panels.optionsOpen ? 'active' : ''}`}
        aria-label="Ansichtsoptionen"
        aria-expanded={panels.optionsOpen}
        aria-controls="view-options"
        title="Ansicht & Stellwerk"
        onClick={() => panels.setOptionsOpen(!panels.optionsOpen)}
      >
        <Settings2 size={20} />
        <span>Ansicht</span>
      </button>
    </>
  );
}

function RailBottom({ ctx }: { ctx: AppCtx }) {
  return (
    <div className="rail-bottom">
      <span className="north">
        N<ArrowLeft size={17} />
      </span>
      <button
        className="tool"
        title="Bedienhilfe"
        aria-label="Bedienhilfe"
        onClick={() => ctx.ui.panels.setHelp(true)}
      >
        <CircleHelp size={20} />
      </button>
    </div>
  );
}

export function ToolRail({ ctx }: { ctx: AppCtx }) {
  return (
    <aside className="tool-rail" aria-label="Kartenwerkzeuge">
      <span className="tool-label">BETRIEB</span>
      <ModeTools ctx={ctx} />
      <SelectTools ctx={ctx} />
      <span className="rail-separator" />
      <ViewTools ctx={ctx} />
      <button
        className="tool"
        title="Karte einpassen"
        aria-label="Karte einpassen"
        onClick={() => ctx.controls.current?.fit()}
      >
        <LocateFixed size={21} />
      </button>
      <RailBottom ctx={ctx} />
    </aside>
  );
}
