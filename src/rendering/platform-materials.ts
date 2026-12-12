import { Assets, Texture } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';

const urls = {
  trackBallast: new URL(
    './assets/track-materials/ballast-rust@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
  trackSand: new URL('./assets/terrain/track.webp?no-inline', import.meta.url)
    .href,
  quarryChimney: new URL(
    './assets/platform-materials/brick@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
  quarryBallast: new URL(
    './assets/platform-materials/gravel@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
  sawmillBoard: new URL(
    './assets/coal-materials/timber@0.25x.webp?no-inline',
    import.meta.url,
  ).href,
  sawmillBeam: new URL(
    './assets/platform-materials/timber@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
  sawmillRoof: new URL(
    './assets/platform-materials/stone@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
  stationOchreBrick: new URL(
    './assets/platform-materials/brick@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
  stationSlate: new URL(
    './assets/platform-materials/stone@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
  platformWeatheredWood: new URL(
    './assets/platform-materials/wood@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
  platformGreenWood: new URL(
    './assets/platform-materials/wood@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
  roofingFelt: new URL(
    './assets/platform-materials/stone@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
  hutPlaster: new URL(
    './assets/platform-materials/plaster@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
  hutRoof: new URL(
    './assets/platform-materials/roof@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
  hutBrick: new URL(
    './assets/platform-materials/brick@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
  hutTimber: new URL(
    './assets/platform-materials/timber@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
  platformStone: new URL(
    './assets/platform-materials/stone@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
  platformGravel: new URL(
    './assets/platform-materials/gravel@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
  platformIron: new URL(
    './assets/platform-materials/iron@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
  cargoWood: new URL(
    './assets/platform-materials/wood@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
  platformWood: new URL(
    './assets/platform-materials/wood@0.125x.webp?no-inline',
    import.meta.url,
  ).href,
};
let pending: Promise<MaterialPalette> | undefined;

export function loadPlatformMaterials(): Promise<MaterialPalette> {
  pending ??= Promise.all(
    Object.entries(urls).map(async ([key, url]) => {
      const texture = await Assets.load<Texture>(url).catch(() => null);
      if (texture) {
        texture.source.style.addressMode = 'repeat';
        texture.source.style.scaleMode = 'linear';
        texture.source.autoGenerateMipmaps = true;
      }
      return [key, texture] as const;
    }),
  ).then(Object.fromEntries);
  return pending;
}
