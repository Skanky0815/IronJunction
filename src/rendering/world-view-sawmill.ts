import { cacheFlat, gpuLift } from './gpu/gpu-routing';
import { createSawmill } from './sawmill-drawing';
import type { BuildingSite } from './object-placement';
import type { WorldContext } from './world-view-types';

export function drawWorldSawmill(ctx: WorldContext, site: BuildingSite) {
  const building = gpuLift(site.z, () =>
    createSawmill(
      'complete',
      { ...ctx.artwork.coal, ...ctx.artwork.platform },
      site.angle,
      false,
      false,
    ),
  );
  building.position.set(site.x, site.y);
  cacheFlat(building);
  ctx.layers.world.addChildAt(
    building,
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
}
