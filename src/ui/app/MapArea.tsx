import { WorldView } from '../../rendering/WorldView';
import type { AppCtx } from './derive';
import { ViewOptions } from './ViewOptions';
import { MapOverlays } from './MapOverlays';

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
      showStopMarkers={view.showStopMarkers}
      mode={nav.mode}
      debug={panels.debug}
      onScale={panels.setMapScale}
      onSelect={ctx.ui.select}
      onCommand={(c) => {
        ctx.command(c);
        nav.setMode('select');
      }}
      consistId={ctx.sel.consist?.id}
      controls={ctx.controls}
    />
  );
}

export function MapArea({ ctx }: { ctx: AppCtx }) {
  return (
    <section className="map-area">
      <MapView ctx={ctx} />
      {ctx.ui.panels.optionsOpen && <ViewOptions ctx={ctx} />}
      <MapOverlays ctx={ctx} />
    </section>
  );
}
