import type { WorldContext } from './world-view-types';
import { createQuay } from './harbour-drawing';

export function drawHarbour(ctx: WorldContext) {
  const quay = ctx.network.quay;
  if (!quay) return;
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  ctx.layers.world.addChildAt(
    createQuay(quay, materials),
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
  ctx.element.dataset.harbourCranes = String(quay.cranes.length);
}
