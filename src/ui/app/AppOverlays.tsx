import { Check, X } from 'lucide-react';
import type { AppCtx } from './derive';
import { clock } from './derive';
import { HandbookDialog } from './Handbook';
import { ViewOptions } from './ViewOptions';
import { VehicleCatalog } from '../catalog/VehicleCatalog';
import { IndustryDialog } from '../economy/IndustryDialog';
import { ServiceDialogs } from './ServiceDialogs';
import { CashbookDialog } from '../ledger/CashbookDialog';
import { TransfersDialog } from '../transfers/TransfersDialog';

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

function Toasts({ toast, error }: { toast: string; error: string }) {
  return (
    <>
      {toast && (
        <div className="toast" role="status">
          <Check size={16} />
          {toast}
        </div>
      )}
      {error && (
        <div className="toast error" role="alert">
          {error}
        </div>
      )}
    </>
  );
}

export function AppOverlays({ ctx, error }: { ctx: AppCtx; error: string }) {
  const { panels } = ctx.ui;
  return (
    <>
      {panels.logOpen && <EventLog ctx={ctx} />}
      <Toasts toast={panels.toast} error={error} />
      {panels.handbook && <HandbookDialog ctx={ctx} />}
      {panels.optionsOpen && <ViewOptions ctx={ctx} />}
      <ServiceDialogs ctx={ctx} />
      <CashbookDialog ctx={ctx} />
      <TransfersDialog ctx={ctx} />
      {panels.industryDialog && (
        <IndustryDialog
          state={ctx.state}
          id={panels.industryDialog}
          onClose={() => panels.setIndustryDialog(null)}
          onChange={panels.setIndustryDialog}
        />
      )}
      {panels.catalog && (
        <VehicleCatalog onClose={() => panels.setCatalog(false)} />
      )}
    </>
  );
}
