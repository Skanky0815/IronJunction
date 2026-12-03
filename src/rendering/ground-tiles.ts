import { Assets, Rectangle, Texture } from 'pixi.js';
import type { GroundKind } from './ground-plan';
import {
  groundAtlasLayout,
  groundAtlasMasks,
  groundAtlasIndices,
} from './ground-atlas-layout.mjs';
const urls = {
  building: [
    new URL('./assets/ground/building-atlas.webp?no-inline', import.meta.url)
      .href,
    new URL('./assets/ground/building-center.webp?no-inline', import.meta.url)
      .href,
  ],
  coal: [
    new URL('./assets/ground/coal-atlas.webp?no-inline', import.meta.url).href,
    new URL('./assets/ground/coal-center.webp?no-inline', import.meta.url).href,
  ],
  water: [
    new URL('./assets/ground/water-atlas.webp?no-inline', import.meta.url).href,
    new URL('./assets/ground/water-center.webp?no-inline', import.meta.url)
      .href,
  ],
};
type Tiles = { center: Texture; edges: Texture[] };
const loaded: Partial<Record<GroundKind, Tiles>> = {};
let pending: Promise<void> | undefined;
async function loadKind(kind: GroundKind) {
  const [atlas, center] = await Promise.all(
    urls[kind].map((url) => Assets.load<Texture>(url).catch(() => null)),
  );
  if (!atlas || !center) return;
  center.source.style.addressMode = 'repeat';
  atlas.source.style.addressMode = 'repeat';
  center.source.style.scaleMode = atlas.source.style.scaleMode = 'linear';
  center.source.autoGenerateMipmaps = true;
  atlas.source.autoGenerateMipmaps = true;
  const edges = atlasEdges(atlas);
  loaded[kind] = { center, edges };
}
function atlasEdges(atlas: Texture) {
  const { columns, stride, gutter, tilePixels } = groundAtlasLayout;
  const frames = groundAtlasMasks.map(
    (_, index) =>
      new Texture({
        source: atlas.source,
        frame: new Rectangle(
          (index % columns) * stride + gutter,
          Math.floor(index / columns) * stride + gutter,
          tilePixels,
          tilePixels,
        ),
      }),
  );
  return groundAtlasIndices.map((index) => frames[index]);
}
export function loadGroundTiles() {
  pending ??= Promise.all(
    (Object.keys(urls) as GroundKind[]).map(loadKind),
  ).then(() => undefined);
  return pending;
}
export const groundTiles = (kind: GroundKind) => loaded[kind];
