import { ArrowRight, Factory } from 'lucide-react';
import { CargoPanel } from '../CargoPanel';
import type { AppCtx } from './derive';
import { TrafficPanel } from './TrafficPanel';
import { Handbook } from './Handbook';
import { FleetList } from './FleetList';
import { SelectionPanel } from './SelectionPanel';

function PanelHeading({ ctx }: { ctx: AppCtx }) {
  const { tab } = ctx.ui.nav;
  return (
    <div className="panel-heading">
      <span className="eyebrow">
        {tab === 'fahrzeuge'
          ? 'FAHRZEUGVERWALTUNG'
          : tab === 'handbuch'
            ? 'BETRIEBSHANDBUCH'
            : 'BETRIEBSLEITSTELLE'}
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
  return tab === 'auftraege' ? (
    <CargoPanel
      state={ctx.state}
      command={ctx.command}
      controls={ctx.controls}
      selectVehicle={(id) => ctx.ui.select({ kind: 'vehicle', id })}
    />
  ) : tab === 'uebergabe' ? (
    <TrafficPanel ctx={ctx} />
  ) : tab === 'handbuch' ? (
    <Handbook ctx={ctx} />
  ) : tab === 'fahrzeuge' ? (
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
          onClick={() => ctx.ui.nav.setTab('handbuch')}
        >
          <ArrowRight size={16} />
        </button>
      </div>
    </aside>
  );
}
