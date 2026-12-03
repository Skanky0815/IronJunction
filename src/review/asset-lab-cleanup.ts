import type { Container } from 'pixi.js';

export function clearLabLayers(layers: Container[]) {
  for (const layer of layers)
    for (const child of layer.removeChildren())
      child.destroy({ children: true, context: true });
}
