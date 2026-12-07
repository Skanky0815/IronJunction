import { Container, Graphics } from 'pixi.js';
import { cacheFlat } from './gpu/gpu-routing';
import { paintAssemblyParts } from './modular/drawing';
import { placedLogYardParts } from './sawmill-log-yard';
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
  );
  building.position.set(area.x + area.w / 2, area.y + area.h / 2);
  cacheFlat(building);
  ctx.layers.world.addChildAt(
    building,
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
  ctx.element.dataset.sawmillBuilding = 'complete';
  drawLogYard(ctx);
}

function drawLogYard(ctx: WorldContext) {
  const parts = placedLogYardParts(ctx.network);
  if (!parts.length) return;
  const yard = new Container(),
    g = new Graphics();
  paintAssemblyParts(
    g,
    parts,
    true,
    { ...ctx.artwork.coal, ...ctx.artwork.platform },
    true,
    false,
  );
  yard.addChild(g);
  yard.label = 'scenery:sawmill:log-yard';
  cacheFlat(yard);
  ctx.layers.world.addChildAt(
    yard,
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
  ctx.element.dataset.sawmillLogStacks = String(parts.length);
}
