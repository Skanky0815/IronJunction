import { Assets, Texture } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';

const materials: MaterialPalette = {};
let pending: Promise<void> | undefined;
export const treeStudyMaterials = () => materials;
export function loadTreeStudyMaterials(): Promise<void> {
  pending ??= Assets.load<Texture>(
    new URL('./assets/trees/oak-bark-study@0.102x.webp', import.meta.url).href,
  )
    .then((texture) => {
      texture.source.style.addressMode = 'repeat';
      texture.source.style.scaleMode = 'linear';
      texture.source.autoGenerateMipmaps = true;
      materials.timber = texture;
    })
    .catch(() => undefined);
  return pending;
}
