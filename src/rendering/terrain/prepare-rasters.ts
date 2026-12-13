import { rasterPlan } from './terrain-raster';
import type { RasterPlan } from './terrain-raster';
import { buildJob } from '../build-job';

export function prepareRasters(plan: RasterPlan) {
  return buildJob(
    () =>
      new Worker(new URL('./terrain-worker.ts', import.meta.url), {
        type: 'module',
      }),
    plan,
    rasterPlan,
  ).result;
}
