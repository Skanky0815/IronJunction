import { Sprite } from 'pixi.js';
import type { Container } from 'pixi.js';
import type { VegetationBox } from './vegetation-space';
import { overlapsVegetation } from './vegetation-space';

type Site = { x: number; y: number; scale: number };
const registered = new WeakMap<Container, Site[]>();
export function registerVegetationSites(layer: Container, sites: Site[]) {
  registered.set(layer, sites);
}
function countSites(sites: Site[], viewport: VegetationBox) {
  return sites.filter((s) => {
    const reach = 12 * s.scale;
    return overlapsVegetation(
      {
        left: s.x - reach,
        top: s.y - reach,
        right: s.x + reach,
        bottom: s.y + reach,
      },
      viewport,
    );
  }).length;
}

export function updateVegetationVisibility(
  layer: Container,
  viewport: VegetationBox,
) {
  const sites = registered.get(layer);
  if (sites) return countSites(sites, viewport);
  let visible = 0;
  for (const child of layer.children) {
    if (!(child instanceof Sprite)) continue;
    const reach = Math.max(
      child.texture.width * Math.abs(child.scale.x),
      child.texture.height * Math.abs(child.scale.y),
    );
    child.visible = overlapsVegetation(
      {
        left: child.x - reach,
        top: child.y - reach,
        right: child.x + reach,
        bottom: child.y + reach,
      },
      viewport,
    );
    if (child.visible) visible++;
  }
  return visible;
}
