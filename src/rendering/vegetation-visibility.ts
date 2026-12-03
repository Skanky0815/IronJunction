import { Sprite } from 'pixi.js';
import type { Container } from 'pixi.js';
import type { VegetationBox } from './vegetation-space';
import { overlapsVegetation } from './vegetation-space';

export function updateVegetationVisibility(
  layer: Container,
  viewport: VegetationBox,
) {
  let visible = 0;
  for (const child of layer.children) {
    if (!(child instanceof Sprite)) continue;
    const width = child.texture.width * child.scale.x;
    const height = child.texture.height * child.scale.y;
    const left = child.x - child.anchor.x * width;
    const top = child.y - child.anchor.y * height;
    child.visible = overlapsVegetation(
      { left, top, right: left + width, bottom: top + height },
      viewport,
    );
    if (child.visible) visible++;
  }
  return visible;
}
