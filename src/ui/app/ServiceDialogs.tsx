import { UiGuide } from '../tutorial/UiGuide';
import { lessonPlan } from '../tutorial/steps';
import { tutorialActive } from './scene';
import type { MapControls } from '../../rendering/WorldView';
import type { IndustryId } from '../../shared/types';
import { Dialog } from '../common/Dialog';
import { OrdersPanel } from '../economy/OrdersPanel';
import type { AppCtx } from './derive';
import { TrafficPanel } from './TrafficPanel';

function closingCtx(ctx: AppCtx): AppCtx {
  const close = () => ctx.ui.panels.setServiceDialog(null);
  const controls = {
    get current(): MapControls | null {
      const c = ctx.controls.current;
      if (!c) return null;
      return {
        ...c,
        focus: (point, scale) => {
          close();
          c.focus(point, scale);
        },
      };
    },
  };
  const select: AppCtx['ui']['select'] = (selection) => {
    close();
    ctx.ui.select(selection);
    if (selection?.kind === 'industry')
      ctx.ui.panels.setIndustryDialog(selection.id as IndustryId);
  };
  return { ...ctx, controls, ui: { ...ctx.ui, select } };
}

export function ServiceDialogs({ ctx }: { ctx: AppCtx }) {
  const { serviceDialog, setServiceDialog } = ctx.ui.panels;
  if (serviceDialog !== 'timetable' && serviceDialog !== 'orders') return null;
  const inner = closingCtx(ctx);
  const timetable = serviceDialog === 'timetable';
  return (
    <Dialog
      label={timetable ? 'Fahrplan' : 'Aufträge'}
      title={timetable ? 'Fahrplan' : 'Aufträge'}
      size="large"
      belowHeader
      overlay={
        timetable &&
        tutorialActive() && <UiGuide pages={lessonPlan(ctx.state).timetable} />
      }
      className={`service-dialog ${timetable ? 'timetable-dialog' : 'orders-dialog'}`}
      onClose={() => setServiceDialog(null)}
    >
      {timetable ? <TrafficPanel ctx={inner} /> : <OrdersPanel ctx={inner} />}
    </Dialog>
  );
}
