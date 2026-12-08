import { Camera as Eye, MathUtils } from 'three';
import type { Object3D } from 'three';
import { RenderContainer } from 'pixi.js';
import type { WebGLRenderer } from 'pixi.js';
import { view as gpuView } from '../gpu/gpu-model';
import { pendingReleases } from '../gpu/gpu-release';
import type { Camera } from '../world-view-camera';
import type { WorldContext } from '../world-view-types';
import { attachModelSink } from './model-engine';
import type { ModelMesh } from './model-engine';
import { fitCameraShadow, shadowMapSize } from './shadow-fit';
import { sharedUniforms } from './three-materials';
import { FACING_FADE, SHADOW_SHADE } from './three-shader';
import { createModels } from './three-models';
import { HIDDEN_PROJECTION, projectionRows } from './three-projection';
import { createReceivers } from './three-receivers';
import { createPass, createThreeRenderer } from './three-renderer';
import { scanRuns } from './three-runs';
import type { Runs } from './three-runs';
import { aimSun, createSun } from './three-sun';

type Host = Pick<WorldContext, 'app' | 'element' | 'layers'>;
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
    queue: [] as Object3D[],
    casters: [] as Object3D[],
    passes: 0,
    texel: 0,
    shade: 0,
  };
}

function createStage({ app, element, layers }: Host) {
  const pixi = app.renderer as WebGLRenderer,
    three = createThreeRenderer(app),
    shared = sharedUniforms(),
    mapSize = shadowMapSize(pixi.resolution),
    sun = createSun(mapSize);
  return {
    app,
    element,
    layers,
    pixi,
    three,
    mapSize,
    shared,
    sun,
    pass: createPass(app, three),
    models: createModels(pixi, shared, app.stage),
    receivers: createReceivers(),
    eye: fixedEye(),
    hidden: fixedEye(HIDDEN_PROJECTION),
    frame: createFrame(),
    camera: null as Camera | null,
    lost: false,
  };
}
type Stage = ReturnType<typeof createStage>;

function loadUniforms({ shared }: Stage) {
  const u = gpuView.uniforms;
  shared.uSun.value.fromArray(u.uSun as Float32Array);
  shared.uDay.value.fromArray(u.uDay as Float32Array);
  shared.uNight.value.fromArray(u.uNight as Float32Array);
  shared.uShade.value = shadowStrength(u.uSun as Float32Array);
  return u.uSun as Float32Array;
}

function prepare(stage: Stage) {
  const { frame, models, sun, eye, element, three } = stage,
    { runs, casters } = frame,
    camera = stage.camera!;
  frame.ready = true;
  frame.id++;
  runs.order.length = 0;
  runs.ends.clear();
  scanRuns(stage.app.stage.renderGroup.instructionSet, runs);
  models.refresh();
  casters.length = 0;
  casters.push(sun);
  for (const mesh of runs.order) casters.push(models.sync(mesh, frame.id));
  const light = loadUniforms(stage),
    fit = fitCameraShadow(camera.view, element, light, stage.mapSize);
  aimSun(sun, fit);
  stage.receivers.cover(fit.center.x, fit.center.y, fit.half);
  eye.projectionMatrix.fromArray(projectionRows(camera.view, element));
  eye.projectionMatrix.transpose();
  frame.texel = fit.texel;
  frame.shade = shadowStrength(light);
  if (frame.shade <= SHADOW_LIMIT) return;
  three.shadowMap.needsUpdate = true;
  stage.pass(casters, stage.hidden);
  frame.passes++;
}

function flush(stage: Stage) {
  const { frame } = stage;
  if (frame.queue.length < 2) return;
  stage.pass(frame.queue, stage.eye);
  frame.passes++;
  frame.queue.length = 1;
}

function drawModel(stage: Stage, mesh: ModelMesh) {
  const { frame, models } = stage;
  if (!frame.ready) prepare(stage);
  if (!frame.queue.length) frame.queue.push(stage.sun);
  const known = models.current(mesh, frame.id);
  frame.queue.push(known ? models.meshOf(mesh) : models.sync(mesh, frame.id));
  if (!known || frame.runs.ends.has(mesh)) flush(stage);
}

function drawGround(stage: Stage) {
  const { frame, receivers } = stage;
  if (!frame.ready) prepare(stage);
  receivers.adopt();
  if (!receivers.shade(frame.shade * groundFacing(stage))) return;
  stage.pass([stage.sun, ...receivers.meshes], stage.eye);
  frame.passes++;
}

function publish({ frame, element, three, models }: Stage) {
  const { render } = three.info;
  element.dataset.threeStats = JSON.stringify({
    frames: frame.id,
    passes: frame.passes,
    drawCalls: render.calls,
    triangles: render.triangles,
    shadowTexel: Math.round(frame.texel * 10000) / 10000,
    shadows: frame.shade > SHADOW_LIMIT,
    ...models.counts(),
    unreleased: pendingReleases(),
  });
  three.info.reset();
  frame.passes = 0;
}

function endFrame(stage: Stage) {
  const { frame } = stage;
  if (!frame.ready) return;
  frame.ready = false;
  frame.queue.length = 0;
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

function groundBridge(stage: Stage) {
  const { world, trackAreas } = stage.layers,
    bridge = new RenderContainer({
      render: () => {
        if (accepts(stage)) drawGround(stage);
      },
    });
  bridge.label = 'three-ground';
  world.addChildAt(bridge, world.getChildIndex(trackAreas) + 1);
  return bridge;
}

function release(stage: Stage) {
  stage.models.dispose();
  stage.receivers.dispose();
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
    bridge = groundBridge(stage),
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
    bridge.destroy();
  };
}

export function mountThreeWorld(host: Host) {
  const stage = createStage(host),
    disconnect = connect(stage);
  return {
    receivers: stage.receivers.pending,
    attach(camera: Camera) {
      stage.camera = camera;
    },
    dispose() {
      disconnect();
      if (!stage.lost) release(stage);
    },
  };
}
