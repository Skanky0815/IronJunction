import { Graphics } from 'pixi.js';
import type { Container } from 'pixi.js';
import { drawWoodlandFloor } from './woodland-floor';
import { vegetationYaw } from './vegetation-model';
import type { VegetationSite } from './vegetation-layout';
import type { VegetationBox } from './vegetation-space';
import { overlapsVegetation } from './vegetation-space';

const bounds = new WeakMap<Container, VegetationBox>();
export function addWoodlandGround(layer: Container, sites: VegetationSite[]) {
  const chunks = new Map<string, Graphics>();
  for (const site of sites) {
    if (site.kind !== 'forest' && !site.woodland) continue;
    const x = Math.floor(site.x / 256) * 256,
      y = Math.floor(site.y / 256) * 256;
    const key = `${x}:${y}`;
    let g = chunks.get(key);
    if (!g) {
      g = new Graphics();
      g.eventMode = 'none';
      chunks.set(key, g);
      bounds.set(g, {
        left: x - 16,
        right: x + 272,
        top: y - 16,
        bottom: y + 272,
      });
      layer.addChild(g);
    }
    drawWoodlandFloor(
      g,
      site.x,
      site.y,
      site.scale * groundScale(site),
      vegetationYaw(site.kind, site.pose),
    );
  }
}
function groundScale(site: VegetationSite) {
  if (site.kind === 'forest') return 1;
  return ['hazel', 'bramble', 'sapling'].includes(site.kind) ? 0.14 : 0.36;
}
export function updateWoodlandGround(
  layer: Container,
  viewport: VegetationBox,
) {
  let visible = 0;
  for (const child of layer.children) {
    const box = bounds.get(child);
    child.visible = !!box && overlapsVegetation(box, viewport);
    if (child.visible) visible++;
  }
  return visible;
}
