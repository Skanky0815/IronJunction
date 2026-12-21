import type { WorldContext } from './world-view-types';
import type { Point } from '../shared/types';
import { createReliefMesh } from './terrain/terrain-relief';
import { terrainTextures } from './terrain/terrain-materials';
import {
  rasterizeTerrain,
  type TerrainBounds,
  type TerrainLayout,
} from './terrain/terrain-weights';
export function meadow(
  ctx: WorldContext,
  bounds: TerrainBounds,
  height: (p: Point) => number,
  spots: Point[],
  paths: TerrainLayout['paths'],
  areas: TerrainLayout['areas'] = [],
  step = 1,
  fade = 24,
  lit = false,
) {
  const weights = rasterizeTerrain({
    bounds,
    metersPerPixel: step <= 3 && paths.length ? Math.min(step, 1.15) : step,
    blur: step <= 3 && paths.length ? 1 : 2,
    areas,
    paths,
    spots: spots.map(({ x, y }) => ({
      x,
      y,
      kind: 'forest',
      radius: 4.5,
      strength: 0.54,
    })),
  });
  ctx.layers.ground.addChild(
    createReliefMesh(weights, terrainTextures(), height, fade, step, lit),
  );
}
