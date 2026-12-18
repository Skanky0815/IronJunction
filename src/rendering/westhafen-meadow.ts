import { fieldPaths, portFields } from './westhafen-fields';
import { WATER_REACH } from './harbour-quay-model';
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

type At = (x: number, y: number) => Point;
export function drawHinterland(ctx: WorldContext, at: At) {
  const origin = at(0, 0);
  const strip = (west: number, east: number, north: number, south: number) => {
    const bounds = {
      left: origin.x + west,
      right: origin.x + east,
      top: origin.y + north,
      bottom: origin.y + south,
    };
    const height = (p: Point) =>
      p.x < 750 && p.y > 168 && p.y < 219 ? 0.026 : 0.002;
    meadow(
      ctx,
      bounds,
      height,
      [],
      fieldPaths(origin),
      portFields(origin),
      north < -550 ? 12 : 3,
      0,
    );
  };
  strip(-WATER_REACH, WATER_REACH, -2200, -465);
  strip(-WATER_REACH, 0, -465, -400);
  strip(0, WATER_REACH, -465, -400);
  strip(-WATER_REACH, 57, -400, -140);
  strip(0, 57, -140, 0);
}
