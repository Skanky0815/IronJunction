import type { WorldContext } from './world-view-types';
import { createQuay } from './harbour-drawing';
import { groundLevelParts } from './ground-level-model';
import { ModelLayer } from './model-layer';
import { paintAssemblyParts } from './modular/drawing';
import { placeAssembly } from './modular/assembly';
import { gpuLift } from './gpu/gpu-routing';
import { groundLevel } from '../simulation/track-height';

export function drawGroundLevels(ctx: WorldContext) {
  const parts = groundLevelParts(ctx.network);
  if (!parts.length) return;
  const layer = new ModelLayer();
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  paintAssemblyParts(
    layer,
    placeAssembly({ id: 'ground-levels', parts }, {}),
    true,
    materials,
    true,
    false,
  );
  ctx.layers.world.addChildAt(
    layer,
    ctx.layers.world.getChildIndex(ctx.layers.terrain) + 1,
  );
}

export function drawHarbour(ctx: WorldContext) {
  const quay = ctx.network.quay;
  if (!quay) return;
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const level = groundLevel(ctx.network, quay.start);
  ctx.layers.world.addChildAt(
    gpuLift(level, () => createQuay(quay, materials)),
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
  ctx.element.dataset.harbourCranes = String(quay.cranes.length);
}
