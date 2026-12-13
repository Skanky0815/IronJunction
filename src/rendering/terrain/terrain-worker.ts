import { rasterPlan } from './terrain-raster';
import type { RasterPlan } from './terrain-raster';

self.onmessage = ({ data }: MessageEvent<RasterPlan>) => {
  const result = rasterPlan(data);
  const transfer = [result.base, ...result.tiles].flatMap((tile) =>
    tile.layers.map((layer) => layer.buffer as ArrayBuffer),
  );
  self.postMessage(result, { transfer });
};
