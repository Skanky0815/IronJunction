import { Camera as Eye, Frustum, MathUtils } from 'three';
import type { Object3D, Vector3 } from 'three';
import { RenderContainer } from 'pixi.js';
import type { Container, WebGLRenderer } from 'pixi.js';
import { view as gpuView } from '../gpu/gpu-model';
import { modelDetailLevel } from '../gpu/model-detail';
import { pendingReleases } from '../gpu/gpu-release';
import type { Camera } from '../world-view-camera';
import type { WorldContext } from '../world-view-types';
import { attachModelSink } from './model-engine';
import type { ModelMesh } from './model-engine';
import { createShadowCache, shadowFitKey } from './shadow-cache';
import { createShadowFitter, shadowMapSize } from './shadow-fit';
import type { ShadowFit } from './shadow-fit';
import { inShadowBox, shadowBox } from './three-cull';
import { createLighting } from './three-lights';
import type { ShadowBox } from './three-cull';
import { sharedUniforms } from './three-materials';
import { FACING_FADE, SHADOW_SHADE } from './three-shader';
import { createModels, liveOf } from './three-models';
import type { Live } from './three-models';
import { HIDDEN_PROJECTION, projectionRows } from './three-projection';
import { createReceivers } from './three-receivers';
import { createPass, createThreeRenderer } from './three-renderer';
import { scanRuns } from './three-runs';
import type { Runs } from './three-runs';
import type { SteamField } from '../steam/steam-field';
import { createSteamCloud } from './three-steam';
import { aimSun, createSun, setSunShadows } from './three-sun';
import { createTrees } from './three-trees';

type Host = Pick<WorldContext, 'app' | 'element' | 'layers' | 'props'>;
const SHADOW_LIMIT = 0.002;

const shadowStrength = (sun: ArrayLike<number>) => SHADOW_SHADE * sun[3];
const groundFacing = ({ shared }: Stage) =>
  MathUtils.smoothstep(shared.uSun.value.z, 0, FACING_FADE);

function fixedEye(rows?: number[]) {
  const eye = new Eye();
  eye.matrixAutoUpdate = false;
  eye.matrixWorldAutoUpdate = false;
  if (rows) eye.projectionMatrix.fromArray(rows).transpose();
  return eye;
}

function createFrame() {
  const runs: Runs = { order: [], ends: new Set() };
  return {
    id: 0,
    ready: false,
    runs,
    pool: [] as Object3D[][],
    pooled: 0,
    casters: [] as Object3D[],
    lives: [] as Live[],
    passes: 0,
    culled: 0,
    reused: false,
    texel: 0,
    shade: 0,
  };
}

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
    pixi = app.renderer as WebGLRenderer,
    three = createThreeRenderer(app),
    shared = sharedUniforms(),
    mapSize = shadowMapSize(pixi.resolution),
    sun = createSun(mapSize),
    models = createModels(pixi, shared, app.stage);
  return {
    ...host,
    pixi,
    three,
    fitView: createShadowFitter(element, mapSize),
    shared,
    sun,
    pass: createPass(app, three),
    models,
    trees: createTrees(models.texture, shared, models.shadowBounds, sun),
    receivers: createReceivers(),
    steam: createSteamCloud(shared),
    lighting: createLighting(three, shared, layers.world, pixi.resolution),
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

function show({ models, frame, frustum }: Stage, live: Live, list: Object3D[]) {
  if (live.entry.uploaded && !frustum.intersectsSphere(live.sphere))
    return void frame.culled++;
  if (!live.group) return void list.push(live.mesh);
  const { matrixWorld } = live.mesh;
  const { uPlace, uText } = live.place;
  models.instancer.show(live.group, list, matrixWorld, uPlace, uText);
}

function cast({ models, frame }: Stage, live: Live, seen: number[]) {
  seen.push(live.id, live.version);
  if (!live.group) return void frame.casters.push(live.mesh);
  const { matrixWorld } = live.mesh;
  models.instancer.cast(
    live.group,
    frame.casters,
    matrixWorld,
    live.place.uPlace,
  );
}

function plan(stage: Stage, box: ShadowBox | null) {
  const { frame, models } = stage,
    seen = stage.cache.casters();
  frame.pooled = 0;
  frame.casters.length = 0;
  frame.casters.push(stage.sun);
  models.instancer.begin();
  const { order, ends } = frame.runs,
    lives = order.map((source) => models.sync(source, frame.id));
  frame.lives = lives;
  let list = nextList(stage);
  for (let i = 0; i < order.length; i++) {
    const live = lives[i];
    show(stage, live, list);
    if (box && live.mesh.castShadow && inShadowBox(box, live.sphere))
      cast(stage, live, seen);
    live.list = ends.has(order[i]) ? list : null;
    if (live.list) list = nextList(stage);
  }
  if (box) stage.trees.cast(frame.casters, seen);
  models.instancer.finish();
}

function aim(stage: Stage, fit: ShadowFit) {
  const { eye, element, models } = stage;
  if (stage.sun.castShadow) aimSun(stage.sun, fit);
  stage.receivers.cover(fit.center.x, fit.center.y, fit.half);
  eye.projectionMatrix.fromArray(projectionRows(stage.camera!.view, element));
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
  stage.three.shadowMap.needsUpdate = true;
  stage.pass(frame.casters, stage.hidden);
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
  const { frame, models } = stage,
    { runs } = frame;
  frame.ready = true;
  frame.id++;
  runs.order.length = 0;
  runs.ends.clear();
  scanRuns(stage.app.stage.renderGroup.instructionSet, runs);
  models.refresh();
  const light = loadUniforms(stage),
    fit = stage.fitView(stage.camera!.view, light, modelDetailLevel() !== 2),
    key = shadowFitKey(fit);
  const shadows = updateShadows(stage, light);
  aim(stage, fit);
  stage.trees.aim(fit, key, gpuView.uniforms.uView as Float32Array, shadows);
  frame.texel = shadows ? fit.texel : 0;
  plan(stage, shadows ? shadowBox(fit) : null);
  castShadows(stage, key + '/' + modelDetailLevel());
  castLamps(stage, fit);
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
  receivers.adopt();
  if (stage.ground.length <= receivers.meshes.length)
    stage.ground = [stage.sun, ...receivers.meshes];
  if (shaded) stage.pass(stage.ground, stage.eye, true);
  if (lit) stage.pass(stage.ground, stage.eye, !shaded, stage.lighting!.ground);
  frame.passes += Number(shaded) + Number(lit);
}

function drawTrees(stage: Stage) {
  const { frame, trees } = stage;
  if (!frame.ready) prepare(stage);
  if (trees.shown.length < 2) return;
  stage.pass(trees.shown, stage.eye);
  frame.passes++;
}

function drawSteam(stage: Stage) {
  const mesh = stage.steam.drawable();
  if (!mesh) return;
  if (!stage.frame.ready) prepare(stage);
  stage.steam.aim(stage.camera!.view, stage.element);
  stage.pass([mesh], stage.eye);
  stage.frame.passes++;
}

function publish(stage: Stage) {
  const { frame, element, three, models, trees } = stage;
  const { render } = three.info;
  element.dataset.threeStats = JSON.stringify({
    frames: frame.id,
    passes: frame.passes,
    drawCalls: render.calls,
    triangles: render.triangles,
    shadowTexel: Math.round(frame.texel * 10000) / 10000,
    shadows: stage.sun.castShadow,
    shadowMapAllocated: !!stage.sun.shadow.map,
    shadowReused: frame.reused,
    culled: frame.culled,
    ...stage.lighting?.stats,
    ...models.counts(),
    ...trees.counts(),
    unreleased: pendingReleases(),
  });
  three.info.reset();
  frame.passes = 0;
  frame.culled = 0;
  frame.reused = false;
}

function endFrame(stage: Stage) {
  const { frame } = stage;
  if (!frame.ready) return;
  frame.ready = false;
  publish(stage);
}

function accepts(stage: Stage) {
  const targets = stage.pixi.renderTarget;
  return (
    !stage.lost &&
    !!stage.camera &&
    targets.renderingToScreen &&
    targets.renderTarget === targets.rootRenderTarget
  );
}

function bridgeFor(stage: Stage, label: string, draw: (stage: Stage) => void) {
  const bridge = new RenderContainer({
    render: () => {
      if (accepts(stage)) draw(stage);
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
  stage.three.dispose();
}

function connect(stage: Stage) {
  const { pixi, app } = stage,
    detach = attachModelSink(pixi, {
      lost: () => stage.lost,
      accepts: () => accepts(stage),
      draw: (mesh) => drawModel(stage, mesh),
    }),
    { trackAreas, woodland } = stage.layers,
    bridges = [
      bridgeAfter(stage, trackAreas, 'three-ground', drawGround),
      bridgeAfter(stage, woodland, 'three-trees', drawTrees),
    ],
    hook = { postrender: () => endFrame(stage) },
    onLost = () => {
      stage.lost = true;
      release(stage);
    };
  pixi.runners.postrender.add(hook);
  app.canvas.addEventListener('webglcontextlost', onLost);
  return () => {
    detach();
    app.canvas.removeEventListener('webglcontextlost', onLost);
    pixi.runners.postrender.remove(hook);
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
