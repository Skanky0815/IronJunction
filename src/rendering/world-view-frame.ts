import { createQuarryAnimation } from './world-view-quarry-animation';
import { drawWorldSwitchLanterns } from './switch-lantern-scene';
import { publishDistantSignals } from './distant-signal-scene';
import { publishMainSignals } from './semaphore-scene';
import { publishGroundSignals } from './ground-signal-scene';
import { createCoaling } from './world-view-coal';
import { createCouplers } from './world-view-couplers';
import { createWaterCranes } from './world-view-water-cranes';
import type { GameState } from '../shared/types';
import { createDynamicScene } from './display-pool';
import type { DynamicScene } from './display-pool';
import { SnapshotInterpolator } from './interpolation';
import { createRenderGate, visualKey } from './render-gate';
import { createFollower } from './world-view-follow';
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
import { drawTrainNumbers, drawVehicleNumbers } from './world-view-trains';
import type { WorldContext, WorldViewProps } from './world-view-types';

type FrameKey = {
  visual: string;
  selection: WorldViewProps['selection'];
  debug: boolean;
  hoveredLever: WorldViewProps['hoveredLever'];
  overlays: string;
  hoveredRoute: WorldViewProps['hoveredRoute'];
  scale: number;
};

function overlayKey(p: WorldViewProps) {
  return `${p.showRoutes}/${p.showSignals}/${p.showTrackNames}/${p.showSelectionFrames}/${p.showBlocks}/${p.showNumbers}/${p.showJourneyTargets}/${p.hoveredBlock}`;
}

function sameFrame(a: FrameKey | null, b: FrameKey) {
  return (
    !!a &&
    a.visual === b.visual &&
    a.selection === b.selection &&
    a.debug === b.debug &&
    a.hoveredLever === b.hoveredLever &&
    a.overlays === b.overlays &&
    a.hoveredRoute === b.hoveredRoute &&
    a.scale === b.scale
  );
}

function publishOverlayFlags(ctx: WorldContext, p: WorldViewProps) {
  const { element } = ctx;
  ctx.layers.labels.renderable = p.showNumbers;
  element.dataset.routesHighlighted = String(p.showRoutes);
  element.dataset.signalsHighlighted = String(p.showSignals);
  element.dataset.trackNamesVisible = String(p.showTrackNames || p.showNumbers);
  element.dataset.numbersVisible = String(p.showNumbers);
  element.dataset.selectionFramesVisible = String(p.showSelectionFrames);
  element.dataset.blocksVisible = String(p.showBlocks);
}

export function createFrameRenderer(
  ctx: WorldContext,
  camera: Camera,
  runs: ReturnType<typeof wireRuns>,
) {
  const { app } = ctx;
  const interpolator = new SnapshotInterpolator();
  const paint = createFramePainter(ctx, camera, runs);
  const quarry = createQuarryAnimation(ctx);
  const cranes = createWaterCranes(ctx);
  const coaling = createCoaling(ctx);
  const couplers = createCouplers(ctx);
  const render = createRenderGate(ctx, camera);
  const follow = createFollower(ctx, camera);
  return () => {
    const props = ctx.props.current,
      seconds = app.ticker.deltaMS / 1000;
    interpolator.push(props.state);
    const s = interpolator.frame(seconds) ?? props.state;
    follow(s, seconds);
    publishOverlayFlags(ctx, props);
    const quarryChanged = quarry(props.state, camera.view);
    const coal = coaling(props.state, camera.view);
    const crane = cranes(props.state, camera.view);
    const coupling = couplers(s, camera.view);
    const signals = paintFrameSignals(ctx, s, seconds, camera);
    const painted = paint(s, props);
    render(quarryChanged || coal || crane || coupling || signals || painted);
  };
}

function createFramePainter(
  ctx: WorldContext,
  camera: Camera,
  runs: ReturnType<typeof wireRuns>,
) {
  const scene = createDynamicScene(ctx.layers.dynamic);
  let last: FrameKey | null = null;
  return (s: GameState, props: WorldViewProps) => {
    const scale = camera.view.scale;
    const visual = visualKey(s);
    const key = { ...props, visual, overlays: overlayKey(props), scale };
    if (sameFrame(last, key)) return false;
    last = key;
    const frame = beginFrame(ctx, scene, { s, props, scale, runs });
    drawDynamicLayer(ctx, scene, frame);
    return true;
  };
}

function beginFrame(
  { element, layers }: WorldContext,
  { g, lamps, targets }: DynamicScene,
  frame: Omit<FrameDraw, 'g' | 'element' | 'wireHighlights'>,
): FrameDraw {
  layers.wireHighlights.clear();
  g.clear();
  lamps.clear();
  targets.clear();
  return { ...frame, g, element, wireHighlights: layers.wireHighlights };
}

function drawDynamicLayer(
  ctx: WorldContext,
  scene: DynamicScene,
  frame: FrameDraw,
) {
  const { element } = ctx;
  element.dataset.renderInterpolated = String(frame.s !== frame.props.state);
  const artwork = ctx.artwork.vehicles;
  drawTrackOverlays(frame);
  let selectionFrameCount = drawInterlockingFrame(frame);
  if (frame.props.debug) drawOccupancyDebug(frame);
  drawSwitchIndicators(frame);
  const vehicles = drawVehicles(frame, { pool: scene.vehicles, artwork });
  selectionFrameCount += vehicles.selectionFrameCount;
  element.dataset.selectionFrameCount = String(selectionFrameCount);
  drawLamps(scene.lamps, frame.s, vehicles.poses, artwork);
  drawTrainNumbers(frame, vehicles.poses, scene.plates);
  drawVehicleNumbers(frame, vehicles.poses, scene.plates);
  drawJourneyTarget({ ...frame, g: scene.targets });
  scene.vehicles.sweep();
  scene.plates.sweep();
  element.dataset.vehicleSpriteCount = String(vehicles.artworkCount);
}

function paintFrameSignals(
  ctx: WorldContext,
  s: GameState,
  dt: number,
  camera: Camera,
) {
  const changed = drawSignals(
    s,
    ctx.layers.signalLayer,
    null,
    ctx.layers.signalDrawing,
    dt,
    {
      materials: ctx.artwork.coal,
      reducedMotion:
        typeof matchMedia !== 'undefined' &&
        matchMedia('(prefers-reduced-motion: reduce)').matches,
      view: camera.view,
      viewport: ctx.element,
    },
  );
  publishGroundSignals(ctx.element, ctx.layers.signalDrawing);
  publishMainSignals(ctx.element, ctx.layers.signalDrawing);
  publishDistantSignals(ctx.element, ctx.layers.signalDrawing);
  return drawWorldSwitchLanterns(ctx, s, dt, camera.view) || changed;
}
