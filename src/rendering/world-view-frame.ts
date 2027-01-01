import { createWorkLife } from './world-view-life';
import { transferPreview } from '../test-levels/transfer-preview';
import { dairyPreview } from '../test-levels/dairy-preview';
import { isOmkVehicle } from './omk-vehicle-layout';
import { animateHarbour } from './westhafen-cranes';
import { drawDriverCab } from './cab-drawing';
import { updateCabView } from './cab-view';
import { firstFrameSection } from './build-profile';
import { locomotiveMaterials } from './workshop-materials';
import { createWorkshopStage } from './world-view-stage';
import { createSandStation } from './world-view-sand';
import { drawCouplings } from './world-view-couplings';
import { drawUnloadWorkers } from './world-view-unload-workers';
import { drawIndustryStock } from './world-view-industry-stock';
import { createRoadCrossing } from './world-view-road-crossing';
import { drawWorldPassengers } from './world-view-passengers';
import { cacheSnapshotPoses } from './pose-cache';
import { renderVehiclePoses as vehiclePoses } from './render-vehicle-poses';
import { drawWorldPersonnel } from './world-view-personnel';
import { drawTrainTailSignals } from './world-view-tail-signals';
import { updateEngineShedRoof } from './world-view-depot';
import { gpuLift, gpuScope } from './gpu/gpu-routing';
import { RAIL_LEVEL } from './track-style';
import { viewAngle, viewElevation } from './modular/assembly';
import { liftTrackwork } from './tracks/map-turnout-motion';
import { setModelScale } from './gpu/model-detail';
import { setGpuCamera, setGpuView } from './gpu/gpu-model';
import { setHazeView } from './gpu/gpu-daylight';
import { createWorldWagons } from './world-view-wagons';
import type { WorldVehicleScene } from './world-view-wagons';
import { createQuarryAnimation } from './world-view-quarry-animation';
import { paintWorldTurnouts } from './tracks/map-turnout-motion';
import { drawWorldSwitchLanterns } from './switch-lantern-scene';
import { publishDistantSignals } from './distant-signal-scene';
import { publishMainSignals } from './semaphore-scene';
import { publishGroundSignals } from './ground-signal-scene';
import { createCoaling } from './world-view-coal';
import { createCouplers } from './world-view-couplers';
import { createWaterCranes } from './world-view-water-cranes';
import type { GameState } from '../shared/types';
import { createDynamicScene } from './display-pool';
import { createDaylight } from './world-view-daylight';
import type { DynamicScene } from './display-pool';
import { SnapshotInterpolator } from './interpolation';
import { createRenderGate, sameVisualState } from './render-gate';
import { createFollower } from './world-view-follow';
import { createSteam } from './world-view-steam';
import type { SteamSurface } from './steam/steam-surface';
import { createClearing } from './world-view-clearing';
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
import { drawVehicles } from './world-view-vehicles';
import { showLocoLamps } from './world-view-loco-lamps';
import { lightPools } from './world-view-light-pools';
import { drawTrainNumbers, drawVehicleNumbers } from './world-view-trains';
import type { WorldContext, WorldViewProps } from './world-view-types';
import { hasCoaling, hasQuarry, hasWaterCrane } from './world-view-facilities';

type FrameKey = {
  visual: GameState;
  selection: WorldViewProps['selection'];
  debug: boolean;
  hoveredLever: WorldViewProps['hoveredLever'];
  overlays: string;
  hoveredRoute: WorldViewProps['hoveredRoute'];
  scale: number;
};

function overlayKey(p: WorldViewProps) {
  return `${!!p.cabLook}/${p.showRoutes}/${p.showSignals}/${p.showTrackNames}/${p.showSelectionFrames}/${p.showBlocks}/${p.showNumbers}/${p.showJourneyTargets}/${p.showLoadingZones}/${p.showTrackAreas}/${p.steam}/${p.hoveredBlock}`;
}

function sameFrame(a: FrameKey | null, b: FrameKey) {
  return (
    !!a &&
    a.selection === b.selection &&
    a.debug === b.debug &&
    a.hoveredLever === b.hoveredLever &&
    a.overlays === b.overlays &&
    a.hoveredRoute === b.hoveredRoute &&
    a.scale === b.scale &&
    sameVisualState(a.visual, b.visual)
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
  const zones = p.showLoadingZones || p.showNumbers;
  ctx.layers.zones.visible = zones;
  element.dataset.loadingZonesVisible = String(zones);
  const areas = p.showTrackAreas || p.showNumbers;
  ctx.layers.trackAreas.visible = areas;
  element.dataset.trackAreasVisible = String(areas);
}

function frameInterpolator() {
  const interpolator = new SnapshotInterpolator();
  const preview = __TEST_LEVELS__ && dairyPreview();
  return (state: GameState, seconds: number) => {
    interpolator.push(state);
    const snapshot = interpolator.frame(seconds) ?? state;
    return {
      s: preview
        ? preview(snapshot)
        : __TEST_LEVELS__
          ? transferPreview(snapshot)
          : snapshot,
      time: interpolator.time,
    };
  };
}

export function createFrameRenderer(
  ctx: WorldContext,
  camera: Camera,
  runs: ReturnType<typeof wireRuns>,
  surface: SteamSurface | null = null,
) {
  const interpolate = frameInterpolator();
  const { platform, coal } = ctx.artwork;
  const paints = { ...platform, coal: coal.coal };
  const g10 = createWorldWagons(paints, locomotiveMaterials(platform, coal));
  const scene = createDynamicScene(ctx.layers.dynamic);
  const paint = createFramePainter(ctx, camera, runs, { scene, g10 });
  const extras = createFrameExtras(ctx, camera, createDaylight(ctx, scene)),
    render = createRenderGate(ctx, camera),
    steam = createSteam(ctx, camera, scene.effects, surface);
  return (changed = false) => {
    const props = ctx.props.current,
      seconds = ctx.app.ticker.deltaMS / 1000;
    const { s, time } = interpolate(props.state, seconds);
    cacheSnapshotPoses(s);
    changed = updateCabView(ctx, camera, s) || changed;
    const animated = extras(s, seconds, time ?? s.time);
    const painted = paint(s, props);
    const wagons = gpuLift(RAIL_LEVEL, () => g10.update(s, seconds));
    ctx.element.dataset.openCargoDoors = g10.doorsLabel();
    const smoke = steam(s, time, props.steam !== false);
    render(changed || animated || painted || wagons || smoke);
  };
}

function createFramePainter(
  ctx: WorldContext,
  camera: Camera,
  runs: ReturnType<typeof wireRuns>,
  { scene, g10 }: { scene: DynamicScene; g10: WorldVehicleScene },
) {
  let last: FrameKey | null = null;
  return (s: GameState, props: WorldViewProps) => {
    g10.prepare(s);
    const view = `${viewAngle()}/${viewElevation()}`;
    const key = {
      ...props,
      visual: s,
      overlays: overlayKey(props) + view + '/' + runs.length,
      scale: camera.view.scale,
    };
    if (last?.overlays !== key.overlays) publishOverlayFlags(ctx, props);
    if (sameFrame(last, key)) return false;
    last = key;
    const frame = beginFrame(ctx, scene, {
      s,
      props,
      scale: key.scale,
      runs,
      view: { ...camera.view },
    });
    drawDynamicLayer(ctx, scene, frame, g10);
    return true;
  };
}

function beginFrame(
  { element, layers }: WorldContext,
  { g, targets }: DynamicScene,
  frame: Omit<FrameDraw, 'g' | 'element' | 'wireHighlights'>,
): FrameDraw {
  layers.wireHighlights.clear();
  g.clear();
  targets.clear();
  return { ...frame, g, element, wireHighlights: layers.wireHighlights };
}

function drawDynamicLayer(
  ctx: WorldContext,
  scene: DynamicScene,
  frame: FrameDraw,
  g10: WorldVehicleScene,
) {
  const { element } = ctx;
  element.dataset.renderInterpolated = String(frame.s !== frame.props.state);
  if (!frame.props.capture) drawTrackOverlays(frame);
  let selectionFrameCount = drawInterlockingFrame(frame);
  if (frame.props.debug) drawOccupancyDebug(frame);
  if (!frame.props.capture) drawSwitchIndicators(frame);
  const { poses, vehicles } = paintVehicles(scene, frame, g10, ctx.network);
  drawDriverCab(frame, scene.vehicles, poses, ctx.artwork.coal);
  selectionFrameCount += vehicles.selectionFrameCount;
  element.dataset.selectionFrameCount = String(selectionFrameCount);
  if (showLocoLamps(lightPools(ctx).set, frame.s, poses))
    lightPools(ctx).update();
  drawRailEquipment(scene, frame);
  gpuLift(RAIL_LEVEL, () => drawWorldPersonnel(frame, scene.personnel, poses));
  const palette = { ...ctx.artwork.platform, coal: ctx.artwork.coal.coal };
  drawUnloadWorkers(frame, scene.workers, poses, palette, g10.doorOf);
  drawIndustryStock(frame, scene.stock, ctx.artwork);
  updateEngineShedRoof(element, frame, poses);
  drawNumberPlates(frame, poses, scene);
  drawJourneyTarget({ ...frame, g: scene.targets });
  finishDynamicLayer(scene, element, frame.s, vehicles);
}

function paintVehicles(
  scene: DynamicScene,
  frame: FrameDraw,
  g10: WorldVehicleScene,
  layout: WorldContext['network'],
) {
  const poses = vehiclePoses(frame.s);
  drawWorldPassengers(frame, scene.passengers, poses, layout);
  const layer = { pool: scene.vehicles, g10 };
  const vehicles = gpuLift(RAIL_LEVEL, () =>
    firstFrameSection('vehicles', () => drawVehicles(frame, layer, poses)),
  );
  return { poses, vehicles };
}

function drawRailEquipment(scene: DynamicScene, frame: FrameDraw) {
  gpuLift(RAIL_LEVEL, () => drawCouplings(frame, scene.couplings));
  gpuLift(RAIL_LEVEL, () =>
    drawTrainTailSignals(frame, scene.tailSignals, scene.tailSignalsBehind),
  );
}

function paintFrameSignals(
  ctx: WorldContext,
  s: GameState,
  dt: number,
  camera: Camera,
  reducedMotion: boolean,
) {
  const { clientWidth, clientHeight } = ctx.element;
  const viewport = { clientWidth, clientHeight };
  const { view, cabOrigin } = camera;
  const options = { view, cabOrigin, viewport, reducedMotion };
  const { signalLayer, signalDrawing } = ctx.layers;
  const changed = firstFrameSection('signals', () =>
    drawSignals(s, signalLayer, null, signalDrawing, dt, {
      ...options,
      materials: ctx.artwork.coal,
    }),
  );
  publishGroundSignals(ctx.element, ctx.layers.signalDrawing);
  publishMainSignals(ctx.element, ctx.layers.signalDrawing);
  publishDistantSignals(ctx.element, ctx.layers.signalDrawing);
  const lanterns = drawWorldSwitchLanterns(ctx, s, dt, options);
  return lanterns || changed;
}

function publishVehicleCounts(
  element: HTMLElement,
  s: GameState,
  poses: { id: string; offstage: boolean }[],
) {
  element.dataset.spatialOmkCount = String(
    poses.filter((p) => !p.offstage && isOmkVehicle(s.vehicles[p.id])).length,
  );
  element.dataset.spatialG10Count = String(
    poses.filter(
      (p) =>
        !p.offstage && s.vehicles[p.id].model === 'G · Gedeckter Verbandswagen',
    ).length,
  );
  element.dataset.spatialT3Count = String(
    poses.filter(
      (p) => !p.offstage && s.vehicles[p.id].model === 'Preußische T 3',
    ).length,
  );
}

function applyLiveView(ctx: WorldContext, camera: Camera) {
  const { rotation, elevation } = camera.view;
  const turned = setGpuView(rotation, elevation);
  setModelScale(camera.cab ? 16 : camera.view.scale);
  setGpuCamera(camera.view, rotation);
  setHazeView(camera.view, ctx.element.clientHeight);
  const lifted = liftTrackwork(ctx, rotation, elevation);
  return turned || lifted;
}

const idle = () => false;

function createFacilities(ctx: WorldContext, camera: Camera) {
  const { network } = ctx;
  return {
    follow: createFollower(ctx, camera),
    life: createWorkLife(ctx),
    sand: createSandStation(ctx),
    stage: createWorkshopStage(ctx),
    crossing: gpuScope(() => createRoadCrossing(ctx)),
    quarry: hasQuarry(network) ? createQuarryAnimation(ctx) : idle,
    cranes: hasWaterCrane(network) ? createWaterCranes(ctx) : idle,
    coaling: hasCoaling(network) ? createCoaling(ctx) : idle,
  };
}

function createFrameExtras(
  ctx: WorldContext,
  camera: Camera,
  daylight: (time: number) => boolean,
) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const facilities = createFacilities(ctx, camera),
    couplers = createCouplers(ctx),
    clear = createClearing(ctx, camera);
  return (s: GameState, seconds: number, time: number) => {
    const props = ctx.props.current;
    facilities.follow(s, ctx.app.ticker.elapsedMS / 1000);
    return [
      daylight(s.time),
      animateHarbour(ctx, camera.view, time, motion.matches),
      applyLiveView(ctx, camera),
      clear(s),
      facilities.quarry(props.state, camera.view),
      facilities.life(s, camera.view, time, motion.matches),
      facilities.sand(props.state),
      facilities.stage(props.state),
      facilities.coaling(props.state, camera.view),
      facilities.cranes(props.state, camera.view),
      facilities.crossing(props.state, camera.view, time),
      couplers(s, camera.view),
      paintFrameSignals(ctx, s, seconds, camera, motion.matches),
      paintWorldTurnouts(ctx, props.state, seconds, motion.matches),
    ].some(Boolean);
  };
}

function finishDynamicLayer(
  scene: DynamicScene,
  element: HTMLDivElement,
  state: GameState,
  vehicles: ReturnType<typeof drawVehicles>,
) {
  scene.vehicles.sweep();
  scene.plates.sweep();
  publishVehicleCounts(element, state, vehicles.poses);
  element.dataset.vehicleModelCount = String(vehicles.modelCount);
}

function drawNumberPlates(
  frame: FrameDraw,
  poses: ReturnType<typeof vehiclePoses>,
  scene: DynamicScene,
) {
  drawTrainNumbers(frame, poses, scene.plates);
  drawVehicleNumbers(frame, poses, scene.plates);
}
