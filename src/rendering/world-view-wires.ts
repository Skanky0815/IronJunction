import { project } from './modular/assembly';
import { wireJob } from './wire-job';
import { buildJob } from './build-job';
import { mountPacked } from './gpu/mount-packed';
import { mapJob } from './map-job';
import type { WorldContext } from './world-view-types';
import { recordDuration, timed } from './build-profile';

const routes = new WeakMap<HTMLElement, ReturnType<typeof wireJob>['runs']>();
export function refreshWires(ctx: WorldContext) {
  const runs = routes.get(ctx.element);
  if (!runs) return;
  ctx.layers.wires.clear();
  drawStrands(
    ctx,
    runs.flatMap((r) => (r.display ?? []).map((line) => line.map(project))),
  );
}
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
  routes.set(ctx.element, job.runs);
  timed('wireDraw', () => drawStrands(ctx, job.strands));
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

function drawStrands(
  ctx: WorldContext,
  strands: ReturnType<typeof wireJob>['strands'],
) {
  const g = ctx.layers.wires;
  for (const points of strands) {
    for (const [width, color] of [
      [0.018, 0x343d33],
      [0.008, 0x969a86],
    ]) {
      g.moveTo(points[0].x, points[0].y);
      for (const p of points.slice(1)) g.lineTo(p.x, p.y);
      g.stroke({ width, color, cap: 'round', join: 'round' });
    }
  }
}
