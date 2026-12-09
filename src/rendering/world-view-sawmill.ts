import { cacheFlat } from './gpu/gpu-routing';
import { createSawmill } from './sawmill-drawing';
import { INDUSTRY_AREAS } from './industry-areas';
import type { WorldContext } from './world-view-types';

export function drawWorldSawmill(ctx: WorldContext) {
  const area = INDUSTRY_AREAS.find((a) => a.id === 'saw')!;
  const building = createSawmill(
    'complete',
    { ...ctx.artwork.coal, ...ctx.artwork.platform },
    0,
    false,
    false,
  );
  building.position.set(area.x + area.w / 2, area.y + area.h / 2);
  cacheFlat(building);
  ctx.layers.world.addChildAt(
    building,
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
  ctx.element.dataset.sawmillBuilding = 'complete';
}
