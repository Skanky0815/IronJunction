import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { placeAssembly, point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { paintAssemblyParts } from './modular/drawing';
import { surface } from './platform-primitives';
import { gpuLift } from './gpu/gpu-routing';
import { RAIL_LEVEL } from './track-style';
import { pathCrossings } from './terrain/path-crossings';
import type { PathCrossing } from './terrain/path-crossings';
import type { WorldContext } from './world-view-types';

import { CROSSING_HALF_SPAN as HALF_SPAN } from './road-crossing-ramps';
const RAIL_OFFSET = 1.435 / 2;
const CLEARANCE = 0.095;
const BOARD = 0.2;
const GAP = 0.006;
const TOP = 0.06;
const SPANS: [number, number][] = [
  [-HALF_SPAN, -RAIL_OFFSET - CLEARANCE],
  [-RAIL_OFFSET + CLEARANCE, RAIL_OFFSET - CLEARANCE],
  [RAIL_OFFSET + CLEARANCE, HALF_SPAN],
];

function crossingPart(c: PathCrossing, index: number): Part {
  const along = { x: Math.cos(c.angle), y: Math.sin(c.angle) },
    across = { x: -along.y, y: along.x },
    boards = Math.max(2, Math.round((c.width + 0.8) / BOARD)),
    start = (-boards * BOARD) / 2;
  const at = (u: number, v: number): Vec3 =>
    point(
      c.x + along.x * u + across.x * v,
      c.y + along.y * u + across.y * v,
      TOP,
    );
  const shapes = Array.from({ length: boards }, (_, i) => {
    const u0 = start + i * BOARD,
      u1 = u0 + BOARD - GAP;
    return SPANS.map(([v0, v1]) =>
      surface(
        [at(u0, v0), at(u0, v1), at(u1, v1), at(u1, v0)],
        0x827b6e,
        'platformWeatheredWood',
      ),
    );
  }).flat();
  return { id: `path-crossing:${index}`, origin: point(), shapes };
}

export function drawPathCrossings(ctx: WorldContext) {
  const parts = pathCrossings(ctx.network).map(crossingPart);
  if (!parts.length) return;
  const layer = new Container(),
    g = new ModelLayer();
  layer.addChild(g);
  gpuLift(RAIL_LEVEL - 0.075, () =>
    paintAssemblyParts(
      g,
      placeAssembly({ id: 'path-crossings', parts }, {}),
      true,
      { ...ctx.artwork.coal, ...ctx.artwork.platform },
      true,
      false,
    ),
  );
  ctx.layers.world.addChildAt(
    layer,
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
  ctx.element.dataset.pathCrossings = String(parts.length);
}
