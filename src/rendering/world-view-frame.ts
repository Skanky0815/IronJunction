import { Graphics } from 'pixi.js';
import type { GameState } from '../shared/types';
import { SnapshotInterpolator } from './interpolation';
import { drawSignals } from './signals';
import type { wireRuns } from './wires';
import type { Camera } from './world-view-camera';
import {
  drawInterlockingFrame,
  drawOccupancyDebug,
  drawSwitchIndicators,
  drawTrackOverlays,
} from './world-view-overlays';
import type { FrameDraw } from './world-view-overlays';
import { drawJourneyTarget } from './world-view-journey';
import { drawLamps, drawVehicles } from './world-view-vehicles';
import { drawTrainNumbers } from './world-view-trains';
import type { WorldContext, WorldViewProps } from './world-view-types';

type FrameKey = {
  state: GameState;
  selection: WorldViewProps['selection'];
  debug: boolean;
  hoveredLever: WorldViewProps['hoveredLever'];
  overlays: string;
  hoveredRoute: WorldViewProps['hoveredRoute'];
  scale: number;
};

function overlayKey(p: WorldViewProps) {
  return `${p.showRoutes}/${p.showSignals}/${p.showTrackNames}/${p.showSelectionFrames}/${p.showBlocks}/${p.hoveredBlock}`;
}

function sameFrame(a: FrameKey | null, b: FrameKey) {
  return (
    !!a &&
    a.state === b.state &&
    a.selection === b.selection &&
    a.debug === b.debug &&
    a.hoveredLever === b.hoveredLever &&
    a.overlays === b.overlays &&
    a.hoveredRoute === b.hoveredRoute &&
    a.scale === b.scale
  );
}

function publishOverlayFlags(element: HTMLDivElement, p: WorldViewProps) {
  element.dataset.routesHighlighted = String(p.showRoutes);
  element.dataset.signalsHighlighted = String(p.showSignals);
  element.dataset.trackNamesVisible = String(p.showTrackNames);
  element.dataset.selectionFramesVisible = String(p.showSelectionFrames);
  element.dataset.blocksVisible = String(p.showBlocks);
}

export function createFrameRenderer(
  ctx: WorldContext,
  camera: Camera,
  runs: ReturnType<typeof wireRuns>,
) {
  const { app, element, layers } = ctx;
  const interpolator = new SnapshotInterpolator();
  let last: FrameKey | null = null;
  return () => {
    const props = ctx.props.current;
    const seconds = app.ticker.deltaMS / 1000;
    interpolator.push(props.state);
    const s = interpolator.frame(seconds) ?? props.state;
    element.dataset.renderInterpolated = String(s !== props.state);
    publishOverlayFlags(element, props);
    const key = {
      ...props,
      state: s,
      overlays: overlayKey(props),
      scale: camera.view.scale,
    };
    drawSignals(s, layers.signalLayer, null, layers.signalDrawing, seconds);
    if (sameFrame(last, key)) return;
    last = key;
    const scale = camera.view.scale;
    drawDynamicLayer(ctx, beginFrame(ctx, { s, props, scale, runs }));
  };
}

function beginFrame(
  { element, layers }: WorldContext,
  frame: Omit<FrameDraw, 'g' | 'element' | 'wireHighlights'>,
): FrameDraw {
  layers.wireHighlights.clear();
  layers.dynamic.removeChildren().forEach((x) => x.destroy({ children: true }));
  const g = new Graphics();
  layers.dynamic.addChild(g);
  return { ...frame, g, element, wireHighlights: layers.wireHighlights };
}

function drawDynamicLayer(ctx: WorldContext, frame: FrameDraw) {
  const { element, layers } = ctx;
  const artwork = ctx.artwork.vehicles;
  drawTrackOverlays(frame);
  let selectionFrameCount = drawInterlockingFrame(frame);
  if (frame.props.debug) drawOccupancyDebug(frame);
  drawSwitchIndicators(frame);
  drawJourneyTarget(frame);
  const vehicles = drawVehicles(frame, { dynamic: layers.dynamic, artwork });
  selectionFrameCount += vehicles.selectionFrameCount;
  element.dataset.selectionFrameCount = String(selectionFrameCount);
  layers.dynamic.addChild(drawLamps(frame.s, vehicles.poses, artwork));
  drawTrainNumbers(frame, vehicles.poses, layers.dynamic);
  element.dataset.vehicleSpriteCount = String(vehicles.artworkCount);
}
