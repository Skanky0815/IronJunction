import { ArrowRight, Factory } from 'lucide-react';
import type { AppCtx } from './derive';
import { SelectionPanel } from './SelectionPanel';

function PanelHeading() {
  return (
    <div className="panel-heading">
      <span className="eyebrow">BETRIEBSLEITSTELLE</span>
      <span className="panel-status">
        <span />
        ONLINE
      </span>
    </div>
  );
}

export function Inspector({ ctx }: { ctx: AppCtx }) {
  return (
    <aside className="inspector">
      <PanelHeading />
      <SelectionPanel ctx={ctx} />
      <div className="panel-footer">
        <Factory size={15} />
        <span>Einzelwagenverkehr beginnt hier.</span>
        <button
          aria-label="Rangieranleitung öffnen"
          onClick={() => ctx.ui.panels.setHandbook(true)}
        >
          <ArrowRight size={16} />
        </button>
      </div>
    </aside>
  );
}
