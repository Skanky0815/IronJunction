import { publishBuildProfile, timed, mapReady } from './build-profile';
import { deferredP8Focus } from './p8-preview-focus';
import { gpuScope } from './gpu/gpu-routing';
import { createFrameRenderer } from './world-view-frame';
import type { WorldContext } from './world-view-types';
import type { Camera } from './world-view-camera';
import type { drawStaticLayout } from './world-view-static';
import type { SteamSurface } from './steam/steam-surface';

type Layout = NonNullable<Awaited<ReturnType<typeof drawStaticLayout>>>;
const BUDGET_MS = 7;

function advance(steps: Generator<boolean>) {
  const until = performance.now() + BUDGET_MS;
  do {
    const next = steps.next();
    if (next.done) return 'complete';
    if (!next.value) return 'waiting';
  } while (performance.now() < until);
  return 'drawing';
}

export function attachWorldTicker(
  ctx: WorldContext,
  camera: Camera,
  { runs, steps }: Layout,
  steam: SteamSurface | null,
) {
  const frame = createFrameRenderer(ctx, camera, runs, steam);
  const focus = deferredP8Focus(ctx, camera);
  const { app, element } = ctx;
  app.ticker.remove(app.render, app);
  element.dataset.buildPending = String(!!steps);
  const draw = progressiveFrame(element, camera, frame, steps);
  app.ticker.add(() =>
    gpuScope(() => {
      focus();
      draw();
    }),
  );
}

function progressiveFrame(
  element: HTMLElement,
  camera: Camera,
  frame: ReturnType<typeof createFrameRenderer>,
  steps: Layout['steps'],
) {
  let first = true;
  return () => {
    if (first) {
      timed('firstFrame', frame);
      publishBuildProfile(element, 'total');
      first = false;
      return;
    }
    if (!steps || !mapReady()) return frame();
    const status = advance(steps);
    if (status === 'complete') camera.apply();
    frame(status !== 'waiting');
    if (status === 'complete') {
      steps = null;
      element.dataset.buildPending = 'false';
      publishBuildProfile(element, 'complete');
    }
  };
}
