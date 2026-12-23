import { addStrokes } from './gpu/map-strokes';
import { wireJob } from './wire-job';
import { buildJob } from './build-job';
import { mountPacked } from './gpu/mount-packed';
import { mapJob } from './map-job';
import type { WorldContext } from './world-view-types';
import { recordDuration, timed } from './build-profile';

export function prepareWires(ctx: WorldContext) {
  return buildJob(
    () =>
      new Worker(new URL('./wire-worker.ts', import.meta.url), {
        type: 'module',
      }),
    mapJob(ctx),
    wireJob,
  ).result;
}

export function drawWorldWireRoutes(
  ctx: WorldContext,
  job: ReturnType<typeof wireJob>,
) {
  const palette = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  for (const [name, ms] of Object.entries(job.times)) recordDuration(name, ms);
  timed('wireDraw', () =>
    addStrokes(
      ctx.layers.wires,
      job.runs.flatMap((r) => r.display ?? []),
      0x343d33,
      0.018,
      1,
      true,
    ),
  );
  const root = mountPacked(job.posts, palette);
  root.label = 'wire-route-infrastructure';
  ctx.layers.world.addChildAt(
    root,
    ctx.layers.world.getChildIndex(ctx.layers.wires) + 1,
  );
  ctx.layers.signalLayer.addChildAt(mountPacked(job.weights, palette), 0);
  Object.assign(ctx.element.dataset, job.counts);
  return job.runs;
}
