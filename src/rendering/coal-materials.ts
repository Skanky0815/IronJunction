import { Assets, Texture } from 'pixi.js';
import type { MaterialKind } from './modular/assembly';
export type MaterialPalette = Partial<Record<MaterialKind, Texture | null>>;
let pending: Promise<MaterialPalette> | undefined;
export function loadCoalMaterials(): Promise<MaterialPalette> {
  pending ??= loadMaterials();
  return pending;
}
const MATERIAL_URLS = {
  timber: new URL(
    './assets/coal-materials/timber@0.25x.webp?no-inline',
    import.meta.url,
  ).href,
  brick: new URL(
    './assets/coal-materials/brick@0.25x.webp?no-inline',
    import.meta.url,
  ).href,
  iron: new URL(
    './assets/coal-materials/iron@0.25x.webp?no-inline',
    import.meta.url,
  ).href,
  coal: new URL(
    './assets/coal-materials/coal@0.25x.webp?no-inline',
    import.meta.url,
  ).href,
  stone: new URL(
    './assets/coal-materials/stone@0.25x.webp?no-inline',
    import.meta.url,
  ).href,
  paving: new URL(
    './assets/coal-materials/paving@0.25x.webp?no-inline',
    import.meta.url,
  ).href,
} satisfies Partial<Record<MaterialKind, string>>;
async function loadMaterials(): Promise<MaterialPalette> {
  const entries = await Promise.all(
    Object.entries(MATERIAL_URLS).map(async ([key, url]) => {
      const texture = await Assets.load<Texture>(url).catch(() => null);
      if (texture) {
        texture.source.style.addressMode = 'repeat';
        texture.source.style.scaleMode = 'linear';
        texture.source.autoGenerateMipmaps = true;
      }
      return [key, texture] as const;
    }),
  );
  return Object.fromEntries(entries);
}
