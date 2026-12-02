import { Check, X } from 'lucide-react';
import type { AppCtx } from './derive';
import { clock } from './derive';
import { HandbookDialog } from './Handbook';
import { ViewOptions } from './ViewOptions';
import { VehicleCatalog } from '../catalog/VehicleCatalog';

function EventLog({ ctx }: { ctx: AppCtx }) {
  return (
    <div className="event-log">
      <div className="section-title">
        BETRIEBSPROTOKOLL
        <button
          aria-label="Protokoll schließen"
          onClick={() => ctx.ui.panels.setLogOpen(false)}
        >
          <X size={14} />
        </button>
      </div>
      {ctx.state.events.toReversed().map((e) => (
        <div key={e.id} className={e.kind}>
          <time>{clock(e.time)}</time>
          <span>{e.message}</span>
        </div>
      ))}
    </div>
  );
}

export function AppOverlays({ ctx, error }: { ctx: AppCtx; error: string }) {
  const { panels } = ctx.ui;
  return (
    <>
      {panels.logOpen && <EventLog ctx={ctx} />}
      {panels.toast && (
        <div className="toast" role="status">
          <Check size={16} />
          {panels.toast}
        </div>
      )}
      {error && (
        <div className="toast error" role="alert">
          {error}
        </div>
      )}
      {panels.handbook && <HandbookDialog ctx={ctx} />}
      {panels.optionsOpen && <ViewOptions ctx={ctx} />}
      {panels.catalog && (
        <VehicleCatalog onClose={() => panels.setCatalog(false)} />
      )}
    </>
  );
}
