import { recordModel, finishCost } from './frame-cost';
import { Frustum, MathUtils } from 'three';
import type { Object3D, Vector3 } from 'three';
import { RenderContainer } from '../scene';
import type { Container } from '../scene';
import { view as gpuView } from '../gpu/gpu-model';
import { modelDetailLevel } from '../gpu/model-detail';
import { pendingReleases } from '../gpu/gpu-release';
import type { Camera } from '../world-view-camera';
import type { WorldContext } from '../world-view-types';
import type { ModelMesh } from './model-engine';
import { createShadowCache, shadowFitKey } from './shadow-cache';
import { createShadowFitter, shadowMapSize } from './shadow-fit';
import type { ShadowFit } from './shadow-fit';
import { shadowCasterFilter, type CasterFilter } from './three-cull';
import { createLighting } from './three-lights';
import { sharedUniforms } from './three-materials';
import { FACING_FADE, SHADOW_SHADE } from './three-shader';
import { createModels, liveOf } from './three-models';
import type { Live } from './three-models';
import { HIDDEN_PROJECTION, projectionRows } from './three-projection';
import { createReceivers } from './three-receivers';
import { createPass } from './three-renderer';
import { scanRuns } from './three-runs';
import { fixedEye, createFrame } from './three-frame';
import type { SteamField } from '../steam/steam-field';
import { createSteamCloud } from './three-steam';
import { aimSun, createSun, setSunShadows } from './three-sun';
import { cabBand, cabLevel, selectDetail } from './cab-detail';
import { createTrees } from './three-trees';

type Host = Pick<WorldContext, 'app' | 'element' | 'layers' | 'props'>;
const SHADOW_LIMIT = 0.002;

const shadowStrength = (sun: ArrayLike<number>) => SHADOW_SHADE * sun[3];
const groundFacing = ({ shared }: Stage) =>
  MathUtils.smoothstep(shared.uSun.value.z, 0, FACING_FADE);

const unattached = () => ({
  eye: fixedEye(),
  hidden: fixedEye(HIDDEN_PROJECTION),
  frustum: new Frustum(),
  ground: [] as Object3D[],
  camera: null as Camera | null,
  lost: false,
});

function createStage(host: Host) {
  const { app, element, layers } = host,
    three = app.renderer.device,
    shared = sharedUniforms(),
    mapSize = shadowMapSize(app.renderer.resolution),
    sun = createSun(mapSize),
    models = createModels(shared);
  return {
    ...host,
    three,
    fitView: createShadowFitter(element, mapSize),
    shared,
    sun,
    pass: createPass(three),
    models,
    trees: createTrees(models.texture, shared, models.shadowBounds, sun),
    receivers: createReceivers(),
    steam: createSteamCloud(shared),
    lighting: createLighting(
      three,
      shared,
      layers.world,
      app.renderer.resolution,
    ),
    cache: createShadowCache(),
    frame: createFrame(),
    ...unattached(),
  };
}
type Stage = ReturnType<typeof createStage>;

function loadUniforms({ shared }: Stage) {
  const u = gpuView.uniforms;
  shared.uSun.value.fromArray(u.uSun as Float32Array);
  shared.uDay.value.fromArray(u.uDay as Float32Array);
  shared.uNight.value.fromArray(u.uNight as Float32Array);
  shared.uHaze.value.fromArray(u.uHaze as Float32Array);
  return u.uSun as Float32Array;
}

function nextList({ frame, sun }: Stage) {
  const list = (frame.pool[frame.pooled++] ??= []);
  list.length = 0;
  list.push(sun);
  return list;
}

function show(
  { models, frame, frustum, camera, app, layers }: Stage,
  source: ModelMesh,
  live: Live,
  list: Object3D[],
) {
  if (live.entry.uploaded && !frustum.intersectsSphere(live.sphere))
    return void frame.culled++;
  let level = modelDetailLevel();
  if (camera?.cabOrigin) {
    const band = cabBand(camera.cabOrigin, live.sphere);
    if (band === null && live.entry.uploaded) return void frame.culled++;
    if (band !== null) frame.bands[band]++;
    level = cabLevel(band ?? 3);
  }
  if (app.renderer.cost)
    recordModel(app.renderer.cost, source, live, level, layers);
  if (!live.group) {
    selectDetail(live.mesh, level);
    return void list.push(live.mesh);
  }
  const { matrixWorld } = live.mesh;
  const { uPlace, uText } = live.place;
  models.instancer.show(live.group, list, matrixWorld, uPlace, uText, level);
}

function cast({ frame }: Stage, live: Live, seen: number[]) {
  seen.push(live.id, live.version);
  if (live.group) frame.grouped.push(live);
  else frame.casters.push(live.mesh);
}

function plan(stage: Stage, casts: CasterFilter | null) {
  const { frame, models } = stage,
    seen = stage.cache.casters();
  frame.pooled = 0;
  frame.casters.length = 0;
  frame.grouped.length = 0;
  frame.casters.push(stage.sun);
  models.instancer.begin();
  const { order, ends } = frame.runs,
    { lives } = frame;
  lives.length = order.length;
  for (let i = 0; i < order.length; i++)
    lives[i] = models.sync(order[i], frame.id);
  let list = nextList(stage);
  for (let i = 0; i < order.length; i++) {
    const live = lives[i];
    show(stage, order[i], live, list);
    if (casts && live.mesh.castShadow && casts(live.sphere))
      cast(stage, live, seen);
    live.list = ends.has(order[i]) ? list : null;
    if (live.list) list = nextList(stage);
  }
  if (casts) stage.trees.cast(frame.casters, seen);
  models.instancer.finish();
}

function aim(stage: Stage, fit: ShadowFit) {
  const { eye, element, models } = stage;
  if (stage.sun.castShadow) aimSun(stage.sun, fit);
  eye.projectionMatrix.fromArray(
    stage.camera!.cab ?? projectionRows(stage.camera!.view, element),
  );
  eye.projectionMatrix.transpose();
  stage.frustum.setFromProjectionMatrix(eye.projectionMatrix);
  models.shadowBounds.center.copy(fit.center as Vector3);
  models.shadowBounds.radius = fit.far;
}

function castShadows(stage: Stage, key: string) {
  const { frame, cache } = stage;
  if (!stage.sun.castShadow) return cache.forget();
  frame.reused = !cache.stale(key);
  if (frame.reused) return;
  const { instancer } = stage.models;
  for (const { group, mesh, place } of frame.grouped)
    instancer.cast(group!, frame.casters, mesh.matrixWorld, place.uPlace);
  instancer.finish();
  stage.three.shadowMap.needsUpdate = true;
  const before = stage.three.info.render.triangles;
  stage.pass(frame.casters, stage.hidden);
  if (stage.app.renderer.cost)
    stage.app.renderer.cost.shadows +=
      stage.three.info.render.triangles - before;
  frame.passes++;
}

function castLamps(stage: Stage, fit: ShadowFit) {
  const { lighting, frame } = stage,
    night = gpuView.uniforms.uNight as Float32Array;
  if (!lighting?.prepare(frame.lives, fit, night)) return;
  stage.pass.into(lighting.field.target, [lighting.field.mesh], stage.hidden);
  frame.passes++;
}

function updateShadows(stage: Stage, light: Float32Array) {
  const { frame, props, sun, three } = stage;
  frame.shade = props.current.shadows === false ? 0 : shadowStrength(light);
  stage.shared.uShade.value = frame.shade;
  const enabled = frame.shade > SHADOW_LIMIT;
  if (sun.castShadow === enabled) return enabled;
  setSunShadows(sun, three, enabled);
  if (!enabled) {
    stage.models.instancer.releaseShadows();
    stage.trees.releaseCanopies();
  }
  return enabled;
}

function prepare(stage: Stage) {
  const { frame } = stage,
    { runs } = frame;
  frame.ready = true;
  frame.id++;
  scanRuns(stage.app.renderer.commands, runs);
  const light = loadUniforms(stage),
    fit = stage.fitView(stage.camera!.view, light, stage.camera!.cabOrigin),
    key = shadowFitKey(fit);
  const shadows = updateShadows(stage, light);
  aim(stage, fit);
  stage.trees.aim(
    fit,
    key,
    gpuView.uniforms.uView as Float32Array,
    shadows,
    !!stage.camera?.cab,
  );
  frame.texel = shadows ? fit.texel : 0;
  const view = stage.camera?.cab ? undefined : stage.frustum;
  plan(stage, shadows ? shadowCasterFilter(fit, view) : null);
  castShadows(stage, key + '/' + modelDetailLevel());
  castLamps(stage, fit);
  if (shadows || stage.lighting?.active())
    stage.receivers.cover(stage.sun, fit, key);
}

function drawStray(stage: Stage, mesh: ModelMesh) {
  const live = stage.models.sync(mesh, stage.frame.id);
  stage.pass([stage.sun, live.mesh], stage.eye);
  stage.frame.passes++;
}

function drawModel(stage: Stage, mesh: ModelMesh) {
  const { frame } = stage;
  if (!frame.ready) prepare(stage);
  const live = liveOf(mesh);
  if (live?.stamp !== frame.id) return drawStray(stage, mesh);
  const list = live.list;
  if (!list || list.length < 2) return;
  stage.pass(list, stage.eye);
  frame.passes++;
}

function drawGround(stage: Stage) {
  const { frame, receivers } = stage;
  if (!frame.ready) prepare(stage);
  const shaded = receivers.shade(frame.shade * groundFacing(stage)),
    lit = !!stage.lighting?.active();
  if (!shaded && !lit) return;
  receivers.crop(stage.frustum);
  if (stage.ground.length <= receivers.meshes.length)
    stage.ground = [stage.sun, ...receivers.meshes];
  const before = stage.three.info.render.triangles;
  if (shaded) stage.pass(receivers.selected, stage.eye, true);
  if (stage.app.renderer.cost)
    stage.app.renderer.cost.shadows +=
      stage.three.info.render.triangles - before;
  if (lit) stage.pass(stage.ground, stage.eye, !shaded, stage.lighting!.ground);
  frame.passes += Number(shaded) + Number(lit);
}

function drawTrees(stage: Stage) {
  const { frame, trees } = stage;
  if (!frame.ready) prepare(stage);
  if (trees.shown.length < 2) return;
  const before = stage.three.info.render.triangles;
  stage.pass(trees.shown, stage.eye);
  if (stage.app.renderer.cost)
    stage.app.renderer.cost.trees += stage.three.info.render.triangles - before;
  frame.passes++;
}

function drawSteam(stage: Stage) {
  const mesh = stage.steam.drawable();
  if (!mesh) return;
  if (!stage.frame.ready) prepare(stage);
  stage.steam.aim(stage.camera!.view, stage.element, stage.camera!.cab);
  stage.pass([mesh], stage.eye);
  stage.frame.passes++;
}

function publish(stage: Stage) {
  const { frame, element, three, models, trees } = stage;
  const { render } = three.info;
  element.dataset.threeStats = JSON.stringify({
    frames: frame.id,
    passes: frame.passes,
    drawCalls: render.calls - stage.app.renderer.directCalls,
    triangles: render.triangles - stage.app.renderer.directTriangles,
    totalDrawCalls: render.calls,
    totalTriangles: render.triangles,
    cost: finishCost(stage.app.renderer.cost, render.triangles),
    shadowTexel: Math.round(frame.texel * 10000) / 10000,
    shadows: stage.sun.castShadow,
    shadowMapAllocated: !!stage.sun.shadow.map,
    shadowReused: frame.reused,
    culled: frame.culled,
    bands: stage.camera?.cab ? frame.bands : undefined,
    ...stage.lighting?.stats,
    ...models.counts(),
    ...trees.counts(),
    unreleased: pendingReleases(),
  });
  frame.passes = 0;
  frame.culled = 0;
  frame.bands.fill(0);
  frame.reused = false;
}

function endFrame(stage: Stage) {
  const { frame } = stage;
  if (!frame.ready) return;
  frame.ready = false;
  publish(stage);
}

function bridgeFor(stage: Stage, label: string, draw: (stage: Stage) => void) {
  const bridge = new RenderContainer({
    render: () => {
      if (!stage.lost && stage.camera) draw(stage);
    },
  });
  bridge.label = label;
  return bridge;
}

function bridgeAfter(
  stage: Stage,
  layer: Container,
  label: string,
  draw: (stage: Stage) => void,
) {
  const { world } = stage.layers,
    bridge = bridgeFor(stage, label, draw);
  world.addChildAt(bridge, world.getChildIndex(layer) + 1);
  return bridge;
}

function release(stage: Stage) {
  stage.models.dispose();
  stage.trees.dispose();
  stage.receivers.dispose();
  stage.steam.dispose();
  stage.lighting?.dispose();
  stage.sun.dispose();
}

function connect(stage: Stage) {
  const { app } = stage,
    { trackAreas, woodland } = stage.layers,
    bridges = [
      bridgeAfter(stage, trackAreas, 'three-ground', drawGround),
      bridgeAfter(stage, woodland, 'three-trees', drawTrees),
    ],
    onLost = () => {
      stage.lost = true;
      release(stage);
    };
  app.renderer.profile = () => !!stage.props.current.showFps;
  app.renderer.afterFrame = () => endFrame(stage);
  app.renderer.model = (mesh) => {
    if (!stage.lost && stage.camera) drawModel(stage, mesh);
  };
  app.canvas.addEventListener('webglcontextlost', onLost);
  return () => {
    app.renderer.profile = undefined;
    app.renderer.model = undefined;
    app.canvas.removeEventListener('webglcontextlost', onLost);
    app.renderer.afterFrame = undefined;
    for (const bridge of bridges) bridge.destroy();
  };
}

export function mountThreeWorld(host: Host) {
  const stage = createStage(host),
    disconnect = connect(stage),
    layer: Container = bridgeFor(stage, 'three-steam', drawSteam);
  return {
    steam: {
      layer,
      show: (field: SteamField, time: number) => stage.steam.show(field, time),
    },
    receivers: stage.receivers.pending,
    lights: !!stage.lighting,
    scenery: stage.trees.pending,
    attach(camera: Camera) {
      stage.camera = camera;
    },
    dispose() {
      disconnect();
      if (!stage.lost) release(stage);
    },
  };
}
