import { Check } from 'lucide-react';
import type { AppCtx } from './derive';
import { HandbookDialog } from './Handbook';
import { ViewOptions } from './ViewOptions';
import { VehicleCatalog } from '../catalog/VehicleCatalog';
import { IndustryDialog } from '../economy/IndustryDialog';
import { ServiceDialogs } from './ServiceDialogs';
import { CashbookDialog } from '../ledger/CashbookDialog';
import { TransfersDialog } from '../transfers/TransfersDialog';
import { RadioLog } from '../radio/RadioLog';
import { usePauseGuard } from './pause-guard';
import { DayEndDialog, useDayEndPrompt } from './DayEndDialog';
import { EmergencyDialog } from './EmergencyDialog';
import { useDayEndAutosave } from './useDayEndAutosave';
import { dialectOf } from '../radio/voice-option';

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

function DayDialogs({ ctx }: { ctx: AppCtx }) {
  return (
    <>
      <DayEndDialog ctx={ctx} />
      <EmergencyDialog ctx={ctx} />
    </>
  );
}

export function AppOverlays({ ctx, error }: { ctx: AppCtx; error: string }) {
  const { panels } = ctx.ui;
  usePauseGuard(ctx);
  useDayEndPrompt(ctx);
  useDayEndAutosave(ctx);
  return (
    <>
      {panels.logOpen && <RadioLog ctx={ctx} />}
      <Toasts toast={panels.toast} error={error} />
      {panels.handbook && <HandbookDialog ctx={ctx} />}
      {panels.optionsOpen && <ViewOptions ctx={ctx} />}
      <ServiceDialogs ctx={ctx} />
      <CashbookDialog ctx={ctx} />
      <TransfersDialog ctx={ctx} />
      <DayDialogs ctx={ctx} />
      {panels.industryDialog && (
        <IndustryDialog
          state={ctx.state}
          id={panels.industryDialog}
          dialect={dialectOf(ctx.state, ctx.ui.view.regionalVoice)}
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
