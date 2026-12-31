import { FreightPreview } from '../dev/FreightPreview';
import { ForestPreview } from '../dev/ForestPreview';
import { RegionalPreview } from '../dev/RegionalPreview';
import { OfficePreview } from '../dev/OfficePreview';
import { LinkedPanel } from '../linked/LinkedPanel';
import { MenuLayer } from '../menu/MenuLayer';
import { Check } from 'lucide-react';
import type { AppCtx } from './derive';
import { HandbookDialog } from './Handbook';
import { ViewOptions } from './ViewOptions';
import { VehicleCatalog } from '../catalog/VehicleCatalog';
import { IndustryOverlay } from '../economy/IndustryOverlay';
import { ServiceDialogs } from './ServiceDialogs';
import { CashbookDialog } from '../ledger/CashbookDialog';
import { TransfersDialog } from '../transfers/TransfersDialog';
import { LineOverviewDialog } from '../line-overview/LineOverviewDialog';
import { TrainTemplatesDialog } from '../dev/TrainTemplatesDialog';
import { DEV_TOOLS } from '../common/debug';
import { RadioLog } from '../radio/RadioLog';
import { usePauseGuard } from './pause-guard';
import { DayEndDialog, useDayEndPrompt } from './DayEndDialog';
import { EmergencyDialog } from './EmergencyDialog';
import { useDayEndAutosave } from './useDayEndAutosave';
import { useInterlockingBell } from '../sound/useSounds';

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

function Previews({ ctx }: { ctx: AppCtx }) {
  const train = ctx.state.linked?.regional?.train;
  return (
    <>
      {__TEST_LEVELS__ && train && !ctx.state.linked?.forestRun && (
        <RegionalPreview train={train} />
      )}
      {__TEST_LEVELS__ && <FreightPreview ctx={ctx} />}
      {__TEST_LEVELS__ && <ForestPreview state={ctx.state} />}
      <TrainTemplatesDialog ctx={ctx} />
      <OfficePreview />
    </>
  );
}

export function AppOverlays({ ctx, error }: { ctx: AppCtx; error: string }) {
  const { panels } = ctx.ui;
  usePauseGuard(ctx);
  useDayEndPrompt(ctx);
  useDayEndAutosave(ctx);
  useInterlockingBell(ctx.state);
  return (
    <>
      {panels.logOpen && <RadioLog ctx={ctx} />}
      <Toasts toast={panels.toast} error={error} />
      <LinkedPanel ctx={ctx} />
      <MenuLayer ctx={ctx} />
      {panels.handbook && <HandbookDialog ctx={ctx} />}
      {panels.optionsOpen && <ViewOptions ctx={ctx} />}
      <ServiceDialogs ctx={ctx} />
      <CashbookDialog ctx={ctx} />
      <TransfersDialog ctx={ctx} />
      <LineOverviewDialog ctx={ctx} />
      {DEV_TOOLS && <Previews ctx={ctx} />}
      <DayDialogs ctx={ctx} />
      {panels.industryDialog && (
        <IndustryOverlay ctx={ctx} id={panels.industryDialog} />
      )}
      {panels.catalog && (
        <VehicleCatalog onClose={() => panels.setCatalog(false)} />
      )}
    </>
  );
}
