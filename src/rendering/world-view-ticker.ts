import { layoutProgress } from './layout-progress';
import { publishBuildProfile, timed, mapReady } from './build-profile';
import { deferredP8Focus } from './p8-preview-focus';
import { gpuScope } from './gpu/gpu-routing';
import { createFrameRenderer } from './world-view-frame';
import type { WorldContext } from './world-view-types';
import type { Camera } from './world-view-camera';
import type { drawStaticLayout } from './world-view-static';
import type { SteamSurface } from './steam/steam-surface';

type Layout = NonNullable<Awaited<ReturnType<typeof drawStaticLayout>>>;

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
  const progress = steps ? layoutProgress(steps) : null;
  const draw = progressiveFrame(element, camera, frame, progress);
  app.ticker.add(() =>
    gpuScope(() => {
      focus();
      draw();
    }),
  );
  return () => progress?.cancel();
}

function progressiveFrame(
  element: HTMLElement,
  camera: Camera,
  frame: ReturnType<typeof createFrameRenderer>,
  progress: ReturnType<typeof layoutProgress> | null,
) {
  let first = true;
  return () => {
    if (first) {
      timed('firstFrame', frame);
      publishBuildProfile(element, 'total');
      first = false;
      return;
    }
    if (!progress || !mapReady()) return frame();
    const status = progress.poll();
    if (status === 'complete') camera.apply();
    frame(status !== 'waiting');
    if (status === 'complete') {
      progress = null;
      element.dataset.buildPending = 'false';
      publishBuildProfile(element, 'complete');
    }
  };
}
