import { withDetail } from './modular/shape-detail';
import { createGpuStaticTemplate } from './gpu/gpu-static-template';
import { assemblyFaces } from './modular/mesh';
import { placedWorkerHouseParts } from './worker-house-model';
import type { Town } from '../levels/scenery';
import type { WorldContext } from './world-view-types';

export function drawTownWorkerInfill(
  ctx: WorldContext,
  sites: NonNullable<Town['infill']>,
) {
  if (!sites.length) return;
  const parts = placedWorkerHouseParts('estate-house');
  const create = createGpuStaticTemplate(
    withDetail('building', () => assemblyFaces(parts)),
    {
      ...ctx.artwork.coal,
      ...ctx.artwork.platform,
    },
  );
  for (const site of sites) {
    const model = create();
    model.place(site.x, site.y, site.angle);
    model.root.position.set(site.x, site.y);
    model.root.label = 'scenery:worker-infill:gpu';
    ctx.layers.scenery.addChild(model.root);
  }
  ctx.element.dataset.townWorkerInfill = String(sites.length);
}
