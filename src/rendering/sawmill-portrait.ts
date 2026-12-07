import { Application, Container } from 'pixi.js';
import { placedSawmillParts } from './sawmill-model';
import { assemblyFaces } from './modular/mesh';
import { groundSquash } from './modular/assembly';
import { toScreen } from './camera-transform';
import {
  createGpuModel,
  liveProject,
  setGpuCamera,
  setGpuView,
} from './gpu/gpu-model';
import { withNoonDaylight } from './gpu/gpu-daylight';
import { loadPlatformMaterials } from './platform-materials';
import { loadCoalMaterials } from './coal-materials';
import type { MaterialPalette } from './coal-materials';
import type { CameraView } from './world-view-types';

const WIDTH = 1000;
const HEIGHT = 460;
const ROTATION = -Math.PI / 7;
const ELEVATION = Math.PI / 4;
type Lifecycle = { disposed: boolean; initialized: boolean };

export function mountSawmillPortrait(host: HTMLElement, onError: () => void) {
  const app = new Application();
  const lifecycle: Lifecycle = { disposed: false, initialized: false };
  void prepare(app, host, lifecycle).catch(() => {
    if (!lifecycle.disposed) onError();
  });
  return () => {
    lifecycle.disposed = true;
    if (lifecycle.initialized) app.destroy(true, { children: true });
  };
}

async function prepare(
  app: Application,
  host: HTMLElement,
  lifecycle: Lifecycle,
) {
  await app.init({
    width: WIDTH,
    height: HEIGHT,
    backgroundAlpha: 0,
    antialias: true,
    resolution: 1.5,
    autoDensity: true,
    autoStart: false,
    preference: 'webgl',
  });
  lifecycle.initialized = true;
  if (lifecycle.disposed) return app.destroy(true, { children: true });
  const [coal, platform] = await Promise.all([
    loadCoalMaterials(),
    loadPlatformMaterials(),
  ]);
  if (lifecycle.disposed) return;
  app.canvas.style.width = '100%';
  app.canvas.style.height = '100%';
  host.appendChild(app.canvas);
  withNoonDaylight(() => {
    drawPortrait(app, { ...coal, ...platform });
    app.render();
  });
}

function portraitCamera(faces: ReturnType<typeof assemblyFaces>): CameraView {
  setGpuView(ROTATION, ELEVATION);
  const unit = {
    scale: 1,
    tx: 0,
    ty: 0,
    rotation: ROTATION,
    squash: groundSquash(ELEVATION),
  };
  const points = faces.flatMap((f) =>
    f.points.map((p) => toScreen(unit, liveProject(p))),
  );
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  const left = Math.min(...xs),
    right = Math.max(...xs);
  const top = Math.min(...ys),
    bottom = Math.max(...ys);
  const scale = Math.min(
    (WIDTH - 70) / (right - left),
    (HEIGHT - 60) / (bottom - top),
  );
  return {
    ...unit,
    scale,
    tx: (WIDTH - (left + right) * scale) / 2,
    ty: (HEIGHT - (top + bottom) * scale) / (2 * unit.squash),
  };
}

function drawPortrait(app: Application, materials: MaterialPalette) {
  const faces = assemblyFaces(placedSawmillParts('complete'));
  const camera = portraitCamera(faces);
  const model = createGpuModel(materials);
  model.setFaces(faces);
  setGpuCamera(camera, ROTATION);
  const world = new Container();
  world.position.set(camera.tx, camera.ty);
  world.scale.set(camera.scale);
  world.rotation = ROTATION;
  world.addChild(model.root);
  app.stage.scale.y = camera.squash!;
  app.stage.addChild(world);
}
