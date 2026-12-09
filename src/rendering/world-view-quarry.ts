import { cacheFlat } from './gpu/gpu-routing';
import { quarryPlacement } from './quarry-placement';
import { createOverheadSiloLayers } from './quarry-overhead-drawing';
import type { WorldContext } from './world-view-types';

export function drawWorldQuarry(ctx: WorldContext) {
  const site = quarryPlacement(ctx.network);
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const { rear, front, foreground } = createOverheadSiloLayers(
    materials,
    site.angle,
    true,
    false,
    false,
  );
  for (const layer of [rear, front, foreground]) {
    layer.position.set(site.x, site.y);
    cacheFlat(layer);
  }
  const { world, rails, dynamic } = ctx.layers;
  world.addChildAt(rear, world.getChildIndex(rails) + 1);
  world.addChildAt(front, world.getChildIndex(dynamic) + 1);
  world.addChildAt(foreground, world.getChildIndex(front) + 1);
  ctx.element.dataset.quarryBuilding = 'overheadPlant';
}
