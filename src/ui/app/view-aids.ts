import type { AppCtx } from './derive';

export function viewAids(ctx: AppCtx) {
  const v = ctx.ui.view;
  return [
    v.showRoutes,
    v.showSignals,
    v.showTrackNames,
    v.showSelectionFrames,
    v.showBlocks,
    v.showJourneyTargets,
    ctx.ui.panels.debug,
  ];
}

export function setViewAids(ctx: AppCtx, enabled: boolean) {
  const v = ctx.ui.view;
  v.setShowRoutes(enabled);
  v.setShowSignals(enabled);
  v.setShowTrackNames(enabled);
  v.setShowSelectionFrames(enabled);
  v.setShowBlocks(enabled);
  v.setShowJourneyTargets(enabled);
  ctx.ui.panels.setDebug(enabled);
}
