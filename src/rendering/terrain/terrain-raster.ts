import { rasterizeTerrain } from './terrain-weights';
import type { TerrainBounds, TerrainLayout } from './terrain-weights';

export type RasterPlan = { layout: TerrainLayout; details: TerrainBounds[] };
export type TerrainRasters = ReturnType<typeof rasterPlan>;

export function rasterPlan({ layout, details }: RasterPlan) {
  const start = performance.now();
  const base = rasterizeTerrain(layout);
  const mid = performance.now();
  const tiles = details.map((bounds) =>
    rasterizeTerrain({ ...layout, bounds, metersPerPixel: 0.5, blur: 2 }),
  );
  return {
    base,
    tiles,
    baseMs: mid - start,
    detailMs: performance.now() - mid,
  };
}
