import type { Command, IndustryId, Selection } from '../../shared/types';
import type { MapPick } from '../../rendering/world-view-types';
import { WorldView } from '../../rendering/WorldView';
import type { AppCtx } from './derive';
import { MapOverlays } from './MapOverlays';
import { routeAction, routeCommands } from '../shunting/route-pick';
import { promotionCapture } from '../../review/promotion-mode';

function selectOnMap(ctx: AppCtx, selection: Selection) {
  ctx.ui.select(selection);
  if (selection?.kind === 'industry')
    ctx.ui.panels.setIndustryDialog(selection.id as IndustryId);
}

function mapHandlers(ctx: AppCtx) {
  const { nav } = ctx.ui;
  return {
    onSelect: (selection: Selection) => selectOnMap(ctx, selection),
    onCommand: (c: Command) => {
      ctx.command(c);
      nav.setMode('select');
    },
    onPick: (pick: MapPick) => {
      if (nav.picker) return nav.picker.pick(pick);
      const list = routeCommands(ctx.state, ctx.sel.consist?.id, pick);
      if (!list.length) return;
      for (const c of list) ctx.command(c);
      nav.setMode('select');
    },
    onCancelPick: () => {
      nav.setPicker(null);
      nav.setMode('select');
    },
    previewPick: (pick: MapPick) =>
      nav.picker
        ? (nav.picker.preview?.(pick) ?? null)
        : routeAction(ctx.state, ctx.sel.consist?.id, pick),
    onLoaded: () => {
      ctx.ui.panels.mapLoaded(ctx.state.paused);
    },
  };
}

const graphics = (view: AppCtx['ui']['view']) => ({
  shadows: view.shadows,
  steam: view.steam,
  trees: view.trees,
});

function mapAids(ctx: AppCtx, capture: boolean) {
  const { view, hover, nav, panels } = ctx.ui;
  return {
    capture,
    selection: capture ? null : nav.selection,
    hoveredLever: capture ? null : hover.hoveredLever,
    hoveredRoute: capture ? null : hover.hoveredRoute,
    hoveredBlock: capture ? null : hover.hoveredBlock,
    showRoutes: !capture && view.showRoutes,
    showSignals: !capture && view.showSignals,
    showTrackNames: !capture && view.showTrackNames,
    showSelectionFrames: !capture && view.showSelectionFrames,
    showBlocks: !capture && view.showBlocks,
    showJourneyTargets: !capture && view.showJourneyTargets,
    showLoadingZones: !capture && view.showLoadingZones,
    showTrackAreas: !capture && view.showTrackAreas,
    showCouplers: !capture && view.showCouplers,
    showNumbers: !capture && view.showNumbers,
    debug: !capture && panels.debug,
  };
}

function MapView({ ctx, capture }: { ctx: AppCtx; capture: boolean }) {
  const { view, nav, panels } = ctx.ui;
  return (
    <WorldView
      state={ctx.state}
      {...mapAids(ctx, capture)}
      {...graphics(view)}
      mode={nav.mode}
      onScale={panels.setMapScale}
      onFollow={panels.setFollowing}
      {...mapHandlers(ctx)}
      consistId={ctx.sel.consist?.id}
      controls={ctx.controls}
    />
  );
}

export function MapArea({ ctx }: { ctx: AppCtx }) {
  const capture = promotionCapture();
  return (
    <section className="map-area">
      <MapView ctx={ctx} capture={capture} />
      {!capture && <MapOverlays ctx={ctx} />}
    </section>
  );
}
