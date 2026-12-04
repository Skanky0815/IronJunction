import { Graphics, Matrix } from 'pixi.js';
import type { MaterialPalette } from '../coal-materials';
import type { BedStrip } from './track-bed-model';
import { BED_COLORS, trackBedPolygon } from './track-bed-model';

export function createTrackBed(strips: BedStrip[], materials: MaterialPalette) {
  const g = new Graphics({ label: 'track-bed', eventMode: 'none' });
  for (const [extra, opacity] of [
    [0.28, 0.12],
    [0.16, 0.24],
    [0.07, 0.45],
    [0, 1],
  ])
    for (const strip of strips) paintStrip(g, strip, materials, extra, opacity);
  return g;
}

function paintStrip(
  g: Graphics,
  strip: BedStrip,
  materials: MaterialPalette,
  extra: number,
  opacity: number,
) {
  const texture =
    materials[strip.kind === 'sand' ? 'trackSand' : 'trackBallast'];
  g.poly(trackBedPolygon(strip, extra)).fill(
    texture
      ? {
          texture,
          matrix: new Matrix(
            2 / texture.source.width,
            0,
            0,
            2 / texture.source.height,
          ),
          textureSpace: 'global',
          alpha: strip.alpha * opacity,
        }
      : { color: BED_COLORS[strip.kind], alpha: strip.alpha * opacity },
  );
  if (texture)
    g.poly(trackBedPolygon(strip, extra)).fill({
      color: strip.kind === 'sand' ? 0xd2c1a4 : 0xbfb5a4,
      alpha: strip.alpha * opacity * 0.22,
    });
}
