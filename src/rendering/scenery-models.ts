import type { Point } from '../shared/types';
import { QUAY_LEVEL, COBBLE } from './harbour-quay-model';
import { bedHeight } from './tracks/track3d/track3d-bed-height';
import { gpuLift } from './gpu/gpu-routing';
import { ModelLayer } from './model-layer';
import { paintAssemblyParts } from './modular/drawing';
import { placeAssembly, point } from './modular/assembly';
import { box } from './platform-primitives';
import { createStructureModel, type StructureSpec } from './structure-models';
import type { WorldContext } from './world-view-types';

const APRON_TOP = 0.038;

function site(
  ctx: WorldContext,
  variant: StructureSpec,
  position: Point,
  angle = 0,
  lift: number | 'apron' = 0,
) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const base =
    lift === 'apron'
      ? Math.max(APRON_TOP, bedHeight(ctx.network, position))
      : lift;
  const model = gpuLift(base, () =>
    createStructureModel(
      variant,
      materials,
      angle,
      false,
      ctx.network.stations?.[0]?.name.toUpperCase(),
    ),
  );
  model.position.set(position.x, position.y);
  ctx.layers.world.addChildAt(
    model,
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
  return base;
}

export function drawApron(
  ctx: WorldContext,
  p: Point,
  width: number,
  length: number,
  top = APRON_TOP,
) {
  const apron = new ModelLayer();
  const color = top === QUAY_LEVEL ? COBBLE : 0xa59a88;
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const shapes = [
    box(0, 0, 0.004, width, length, top - 0.004, color, 'paving'),
  ];
  const paving = { id: 'paving', origin: point(), shapes };
  const parts = placeAssembly({ id: 'quay-apron', parts: [paving] }, {});
  paintAssemblyParts(apron, parts, true, materials, true, false);
  apron.position.set(p.x, p.y);
  ctx.layers.world.addChildAt(
    apron,
    ctx.layers.world.getChildIndex(ctx.layers.terrain) + 1,
  );
}

export { site as drawStructure };
