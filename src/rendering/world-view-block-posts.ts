import { cacheFlat } from './gpu/gpu-routing';
import { Container } from 'pixi.js';
import { createBlockPost } from './block-post-drawing';
import { blockPostPlacement } from './block-post-placement';
import type { Interlocking } from '../shared/types';
import type { WorldContext } from './world-view-types';

export function drawWorldBlockPost(ctx: WorldContext, box: Interlocking) {
  const p = blockPostPlacement(box);
  if (!p) return false;
  const building = createBlockPost(
    p.variant,
    { ...ctx.artwork.coal, ...ctx.artwork.platform },
    p.angle,
    box.id,
    false,
  );
  building.position.set(p.x, p.y);
  cacheFlat(building);
  blockPostLayer(ctx).addChild(building);
  ctx.element.dataset.blockPostBuildings = ctx.network.interlockings
    .filter((b) => blockPostPlacement(b))
    .map((b) => `${b.id}:${blockPostPlacement(b)!.variant}`)
    .join(',');
  return true;
}

function blockPostLayer(ctx: WorldContext): Container {
  const existing = ctx.layers.world.children.find(
    (c) => c.label === 'block-post-buildings',
  );
  if (existing) return existing as Container;
  const layer = new Container({
    label: 'block-post-buildings',
    eventMode: 'none',
  });
  ctx.layers.world.addChildAt(
    layer,
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
  return layer;
}
