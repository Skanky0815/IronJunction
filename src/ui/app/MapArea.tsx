import type { Command, IndustryId, Selection } from '../../shared/types';
import type { MapPick } from '../../rendering/world-view-types';
import { WorldView } from '../../rendering/WorldView';
import type { AppCtx } from './derive';
import { MapOverlays } from './MapOverlays';
import { routeAction, routeCommands } from '../shunting/route-pick';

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
      ctx.ui.panels.openStartHandbook();
      ctx.ui.panels.mapLoaded(ctx.state.paused);
    },
  };
}

const graphics = (view: AppCtx['ui']['view']) => ({
  shadows: view.shadows,
  steam: view.steam,
  trees: view.trees,
});

function MapView({ ctx }: { ctx: AppCtx }) {
  const { view, hover, nav, panels } = ctx.ui;
  return (
    <WorldView
      state={ctx.state}
      selection={nav.selection}
      hoveredLever={hover.hoveredLever}
      hoveredRoute={hover.hoveredRoute}
      hoveredBlock={hover.hoveredBlock}
      showRoutes={view.showRoutes}
      showSignals={view.showSignals}
      showTrackNames={view.showTrackNames}
      showSelectionFrames={view.showSelectionFrames}
      showBlocks={view.showBlocks}
      showJourneyTargets={view.showJourneyTargets}
      showLoadingZones={view.showLoadingZones}
      showTrackAreas={view.showTrackAreas}
      showCouplers={view.showCouplers}
      showNumbers={view.showNumbers}
      {...graphics(view)}
      mode={nav.mode}
      debug={panels.debug}
      onScale={panels.setMapScale}
      onFollow={panels.setFollowing}
      {...mapHandlers(ctx)}
      consistId={ctx.sel.consist?.id}
      controls={ctx.controls}
    />
  );
}

export function MapArea({ ctx }: { ctx: AppCtx }) {
  return (
    <section className="map-area">
      <MapView ctx={ctx} />
      <MapOverlays ctx={ctx} />
    </section>
  );
}
