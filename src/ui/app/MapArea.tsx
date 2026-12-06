import type { Command, IndustryId, Selection } from '../../shared/types';
import type { MapPick } from '../../rendering/world-view-types';
import { WorldView } from '../../rendering/WorldView';
import type { AppCtx } from './derive';
import { MapOverlays } from './MapOverlays';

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
    onPick: (pick: MapPick) => nav.picker?.pick(pick),
    onLoaded: () => {
      ctx.ui.panels.openStartHandbook();
      ctx.ui.panels.mapLoaded(ctx.state.paused);
    },
  };
}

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
      showNumbers={view.showNumbers}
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
