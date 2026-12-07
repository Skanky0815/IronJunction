import type { AppCtx } from '../app/derive';

export function openTransfer(ctx: AppCtx, locomotiveId: string) {
  ctx.ui.panels.setTransferLocomotiveId(locomotiveId);
  ctx.ui.panels.setIndustryDialog(null);
  ctx.ui.panels.setServiceDialog('transfers');
}
