import { ArrowRight, Factory } from 'lucide-react';
import type { AppCtx } from './derive';
import { FleetList } from './FleetList';
import { SelectionPanel } from './SelectionPanel';

function PanelHeading({ ctx }: { ctx: AppCtx }) {
  const { tab } = ctx.ui.nav;
  return (
    <div className="panel-heading">
      <span className="eyebrow">
        {tab === 'fahrzeuge' ? 'FAHRZEUGVERWALTUNG' : 'BETRIEBSLEITSTELLE'}
      </span>
      <span className="panel-status">
        <span />
        ONLINE
      </span>
    </div>
  );
}

function InspectorContent({ ctx }: { ctx: AppCtx }) {
  const { tab } = ctx.ui.nav;
  return tab === 'fahrzeuge' ? (
    <FleetList ctx={ctx} />
  ) : (
    <SelectionPanel ctx={ctx} />
  );
}

export function Inspector({ ctx }: { ctx: AppCtx }) {
  return (
    <aside className="inspector">
      <PanelHeading ctx={ctx} />
      <InspectorContent ctx={ctx} />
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
