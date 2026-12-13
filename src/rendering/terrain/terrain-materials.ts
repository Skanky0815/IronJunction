import { Assets } from '../scene';
import type { Texture } from '../scene';

export const TERRAIN_MATERIALS = [
  'meadow',
  'field',
  'track',
  'forest',
  'coal',
] as const;
export type TerrainMaterial = (typeof TERRAIN_MATERIALS)[number];
export type TerrainTextureKey = TerrainMaterial | 'mud';
export type TerrainTextures = Partial<
  Record<TerrainTextureKey, Texture | null>
>;
export const TERRAIN_TILE_METERS = 8;

export const TERRAIN_FALLBACK: Record<TerrainTextureKey, number> = {
  meadow: 0x6f8a49,
  field: 0x6e5539,
  track: 0x8f7c5e,
  forest: 0x5c4630,
  coal: 0x403b34,
  mud: 0x564b3c,
};

const URLS: Record<TerrainTextureKey, string> = {
  meadow: new URL('../assets/terrain/meadow.webp?no-inline', import.meta.url)
    .href,
  field: new URL('../assets/terrain/field.webp?no-inline', import.meta.url)
    .href,
  track: new URL('../assets/terrain/track.webp?no-inline', import.meta.url)
    .href,
  forest: new URL('../assets/terrain/forest.webp?no-inline', import.meta.url)
    .href,
  coal: new URL('../assets/terrain/coal.webp?no-inline', import.meta.url).href,
  mud: new URL('../assets/terrain/mud.webp?no-inline', import.meta.url).href,
};

async function loadOne(url: string) {
  const texture = await Assets.load<Texture>(url).catch(() => null);
  if (!texture) return null;
  texture.source.style.addressMode = 'repeat';
  texture.source.style.scaleMode = 'linear';
  texture.source.style.mipmapFilter = 'linear';
  texture.source.autoGenerateMipmaps = true;
  texture.source.updateMipmaps();
  return texture;
}

let pending: Promise<TerrainTextures> | undefined;
let loaded: TerrainTextures = {};
export const terrainTextures = () => loaded;
export function loadTerrainMaterials(): Promise<TerrainTextures> {
  pending ??= Promise.all(
    Object.entries(URLS).map(
      async ([k, url]) => [k, await loadOne(url)] as const,
    ),
  ).then((entries) => (loaded = Object.fromEntries(entries)));
  return pending;
}
