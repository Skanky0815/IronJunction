import { networkLevel } from '../levels/catalog';
import { scenePlan, sceneryEnabled } from './scene-mode';
import type { WorldContext } from './world-view-types';

import { mountCranes } from './westhafen-cranes';
import { createQuay } from './harbour-drawing';
import { groundLevelParts } from './ground-level-model';
import { ModelLayer } from './model-layer';
import { paintAssemblyParts } from './modular/drawing';
import { placeAssembly } from './modular/assembly';
import { gpuLift } from './gpu/gpu-routing';
import { groundLevel } from '../simulation/track-height';

export function drawGroundLevels(ctx: WorldContext) {
  const parts = groundLevelParts(
    ctx.network,
    sceneryEnabled()
      ? networkLevel(ctx.network)?.map.terrain.terrace
      : undefined,
  );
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
  const animate = scenePlan(ctx.network)?.quayCranes?.(quay);
  const basin = sceneryEnabled()
    ? networkLevel(ctx.network)?.map.terrain.basin
    : undefined;
  const harbour = gpuLift(level, () =>
    createQuay(animate ? { ...quay, cranes: [] } : quay, materials, basin),
  );
  const count = animate
    ? mountCranes(ctx, quay, harbour, animate)
    : quay.cranes.length;
  ctx.layers.world.addChildAt(
    harbour,
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
  ctx.element.dataset.harbourCranes = String(count);
}
