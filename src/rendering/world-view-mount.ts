import type { MapControls } from './world-view-types';
import type { CameraPose } from '../shared/camera-pose';
import { applyCameraPose, cameraPose, stationPose } from './world-view-pose';
import {
  publishBuildProfile,
  startBuildProfile,
  timed,
  timedAsync,
} from './build-profile';
import { roadCrossingSite } from './road-crossing-site';
import { deferredP8Focus } from './p8-preview-focus';
import { focusWorkerHouses } from './world-view-worker-houses';
import { stationPlatform } from './platform-station';
import { gpuScope } from './gpu/gpu-routing';
import { loadThreeModels, startThreeModels } from './three/three-start';
import type { SteamSurface } from './steam/steam-surface';
import { sample } from '../simulation/geometry';
import { disposeMapTrackwork } from './tracks/map-trackwork';
import { createClearanceMarkerArtwork } from './clearance-marker-drawing';
import { createZoneMarkerArtwork } from './zone-markers';
import { VegetationLibrary } from './vegetation-library';
import { createStopMarkerArtwork } from './stop-markers';
import type { Network } from '../shared/types';
import { createCamera, watchResize } from './world-view-camera';
import { createFrameRenderer } from './world-view-frame';
import { attachPointerInput } from './world-view-pointer';
import {
  DEFAULT_CAMERA_ROTATION,
  rememberedCamera,
} from './world-view-rotation';
import { setViewAngle } from './modular/assembly';
import {
  createApplication,
  createSceneLayers,
  loadWorldArtwork,
  seededRandom,
} from './world-view-setup';
import { drawStaticLayout } from './world-view-static';
import { focusTestLevel } from './world-view-level';
import type {
  NameplateLayers,
  PropsRef,
  WorldContext,
} from './world-view-types';

export async function mountWorld(
  element: HTMLDivElement,
  props: PropsRef,
  plates: NameplateLayers,
  isDisposed: () => boolean,
): Promise<() => void> {
  const app = await createApplication(element);
  try {
    return await mountInitializedWorld(element, props, plates, isDisposed, app);
  } catch (error) {
    app.destroy(true, { children: true, context: true });
    throw error;
  }
}

async function mountInitializedWorld(
  element: HTMLDivElement,
  props: PropsRef,
  plates: NameplateLayers,
  isDisposed: () => boolean,
  app: Awaited<ReturnType<typeof createApplication>>,
): Promise<() => void> {
  startBuildProfile();
  await timedAsync('threeImport', loadThreeModels);
  const artwork = await timedAsync('artwork', () => loadWorldArtwork(element));
  if (isDisposed()) {
    app.destroy({ removeView: true });
    return () => {};
  }
  element.appendChild(app.canvas);
  return startWorld({
    element,
    app,
    layers: createSceneLayers(app),
    network: props.current.state.network,
    artwork,
    props,
    plates,
    random: seededRandom(props.current.state.seed),
    vegetation: new VegetationLibrary(app.renderer),
  });
}

function mapControls(
  ctx: WorldContext,
  camera: ReturnType<typeof createCamera>,
): MapControls {
  const { zoom, fit, focus, pan, rotate, spin, settle, tilt } = camera;
  const follow = (id: string | null) => camera.follow.set(id);
  const pose = () => cameraPose(ctx, camera);
  const setPose = (p: CameraPose | null) =>
    applyCameraPose(ctx, camera, p ?? stationPose(ctx));
  return {
    zoom,
    fit,
    focus,
    pan,
    follow,
    rotate,
    spin,
    settle,
    tilt,
    pose,
    setPose,
  };
}

function startWorld(ctx: WorldContext) {
  const { app, element, props } = ctx;
  if (!rememberedCamera().view) setViewAngle(DEFAULT_CAMERA_ROTATION);
  const three = startThreeModels(ctx);
  const runs = gpuScope(() => {
    const drawn = drawStaticLayout(ctx);
    timed('railMarkers', () => addRailMarkers(ctx));
    return drawn;
  });
  const camera = createCamera(ctx);
  three.attach(camera);
  const controls = mapControls(ctx, camera);
  props.current.controls.current = controls;
  const observer = watchResize(element, camera, () => app.resize());
  camera.follow.set(rememberedCamera().follow);
  focusStart(ctx, camera);
  attachPointerInput(ctx, camera);
  attachWorldTicker(ctx, camera, runs, three.steam);
  return () => {
    observer.disconnect();
    if (props.current.controls.current === controls)
      props.current.controls.current = null;
    ctx.vegetation.destroy();
    disposeMapTrackwork(ctx);
    three.dispose();
    app.destroy({ removeView: true }, { children: true, context: true });
  };
}

function attachWorldTicker(
  ctx: WorldContext,
  camera: ReturnType<typeof createCamera>,
  runs: ReturnType<typeof drawStaticLayout>,
  steam: SteamSurface | null,
) {
  const frame = createFrameRenderer(ctx, camera, runs, steam);
  const focus = deferredP8Focus(ctx, camera);
  ctx.app.ticker.remove(ctx.app.render, ctx.app);
  let first = true;
  ctx.app.ticker.add(() =>
    gpuScope(() => {
      focus();
      if (!first) return frame();
      timed('firstFrame', frame);
      publishBuildProfile(ctx.element, 'total');
      first = false;
    }),
  );
}

function focusStart(
  ctx: WorldContext,
  camera: ReturnType<typeof createCamera>,
) {
  if (
    import.meta.env.DEV &&
    new URLSearchParams(location.search).get('ansicht') === 'schranke'
  ) {
    const site = roadCrossingSite(ctx.network);
    if (site) camera.focus({ x: site.x - 2, y: site.y - 2 }, 14);
    return;
  }
  if (focusTestLevel(ctx, camera)) return;
  focusG10Preview(ctx, camera);
  focusArtworkPreview(ctx, camera);
}

export function layoutKey(network: Network) {
  return JSON.stringify({
    edges: Object.values(network.edges).map((e) => [
      e.id,
      e.name,
      e.from,
      e.to,
      e.geometry.segments,
    ]),
    switches: network.switches.map((sw) => [
      sw.id,
      sw.nodeId,
      sw.stem,
      sw.branches,
    ]),
    signals: network.signals.map((s) => [
      s.id,
      s.kind,
      s.position,
      s.arms,
      s.interlockingId,
      s.distantFor,
    ]),
    boxes: network.interlockings,
    stopMarkers: network.stopMarkers,
  });
}

function focusG10Preview(
  ctx: WorldContext,
  camera: ReturnType<typeof createCamera>,
) {
  if (
    !(import.meta.env.DEV || import.meta.env.VITE_ASSET_REVIEW) ||
    !isVehiclePreview(
      new URLSearchParams(location.search).get('aufstellung') ?? '',
    )
  )
    return;
  const setup = new URLSearchParams(location.search).get('aufstellung') ?? '';
  if (setup.startsWith('p8')) return;
  const coach = coachPreview(setup);
  const bent = setup.endsWith('kurve');
  const edge = previewEdge(setup, coach, bent);
  const curve = ctx.network.edges[edge].geometry;
  const p =
    setup === 'fahrgaeste'
      ? stationPreviewCenter(ctx)
      : sample(curve, previewDistance(setup, coach, bent));
  camera.focus(p, previewZoom(ctx, setup, coach));
}

function addRailMarkers(ctx: WorldContext) {
  mountVehicleReview(ctx);
  const boards = createStopMarkerArtwork(ctx.network, ctx.artwork.coal);
  ctx.layers.world.addChildAt(
    boards,
    ctx.layers.world.getChildIndex(ctx.layers.dynamic) + 1,
  );
  ctx.element.dataset.stopBoardCount = String(boards.children.length);
  const markers = createClearanceMarkerArtwork(ctx.network);
  ctx.layers.world.addChildAt(
    markers,
    ctx.layers.world.getChildIndex(ctx.layers.dynamic),
  );
  ctx.element.dataset.clearanceMarkerCount = String(markers.children.length);
  const zones = createZoneMarkerArtwork(ctx.network);
  ctx.layers.world.addChildAt(
    zones,
    ctx.layers.world.getChildIndex(ctx.layers.dynamic),
  );
  ctx.element.dataset.zoneMarkerCount = String(zones.children.length);
}

function isVehiclePreview(setup: string) {
  return [
    'personal',
    'personal-kurve',
    'p8',
    'p8-kurve',
    'g81',
    'g81-kurve',
    't11',
    't11-kurve',
    'g10',
    'express',
    'express-kurve',
    'express-spiel',
    'express-spiel-kurve',
    'pwpost',
    'pwpost-spiel',
    'pw',
    'sml',
    'omk',
    'omk-kurve',
    'fahrgaeste',
    'abteilwagen',
    'abteilwagen-kurve',
    'pw3',
    'pw3-kurve',
  ].includes(setup);
}

function previewDistance(setup: string, coach: boolean, bent: boolean) {
  if (setup === 'p8-kurve') return 70;
  if (setup === 'p8') return 240;
  if (setup === 'express-spiel-kurve') return 75;
  if (setup === 'express-spiel') return 235;
  if (setup.startsWith('express')) return bent ? 65 : 235;
  if (!bent)
    return coach
      ? 314
      : ['pw', 'pwpost', 'express'].includes(setup)
        ? 190
        : 171.5;
  return coach
    ? 10
    : setup.startsWith('g81') || setup.startsWith('personal')
      ? 45
      : 35;
}

function stationPreviewCenter(ctx: WorldContext) {
  const decks = stationPlatform(ctx.network).filter((p) => p.kind === 'gravel');
  return {
    x: decks.reduce((x, p) => x + p.origin.x, 0) / decks.length,
    y: decks[0].origin.y,
  };
}

function coachPreview(setup: string) {
  return (
    setup === 'fahrgaeste' ||
    setup.startsWith('abteilwagen') ||
    setup.startsWith('pw3') ||
    setup.startsWith('t11')
  );
}

function mountVehicleReview(ctx: WorldContext) {
  if (!(import.meta.env.DEV || import.meta.env.VITE_ASSET_REVIEW)) return;
  const setup = new URLSearchParams(location.search).get('aufstellung');
  if (setup === 'pw')
    void import('../review/pw-map-review').then((m) =>
      gpuScope(() => m.mountPwMapReview(ctx)),
    );
  if (setup === 'express' || setup === 'express-kurve')
    void import('../review/express-coach-map-review').then((m) =>
      gpuScope(() => m.mountExpressCoachReview(ctx)),
    );
  if (setup === 'pwpost')
    void import('../review/pwpost-map-review').then((m) =>
      gpuScope(() => m.mountPwPostMapReview(ctx)),
    );
}

function previewEdge(setup: string, coach: boolean, bent: boolean) {
  if (setup === 'p8') return 'g0';
  if (setup === 'express-spiel-kurve') return 'sawLead';
  if (setup.startsWith('express')) return 'g0';
  return bent
    ? 'sawLead'
    : ['pw', 'pwpost', 'express'].includes(setup)
      ? 'g4'
      : coach
        ? 'g1'
        : 'g3';
}

function previewZoom(ctx: WorldContext, setup: string, coach: boolean) {
  const width = setup.startsWith('p8')
    ? 150
    : setup.startsWith('express')
      ? 110
      : coach
        ? 82
        : ['pw', 'pwpost'].includes(setup)
          ? 75
          : 40;
  return Math.min(16, (ctx.element.clientWidth - 35) / width);
}

function focusArtworkPreview(
  ctx: WorldContext,
  camera: ReturnType<typeof createCamera>,
) {
  focusWorkerHouses(camera);
  if (import.meta.env.DEV || import.meta.env.VITE_ASSET_REVIEW)
    void import('../review/dg-preview-camera').then((m) =>
      m.focusDgPreview(ctx, camera),
    );
  if (import.meta.env.DEV)
    void import('../review/promotion').then((m) =>
      m.mountPromotion(ctx, camera),
    );
}
