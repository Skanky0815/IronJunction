import type { Container } from '../rendering/scene';

export function clearLabLayers(layers: Container[]) {
  for (const layer of layers)
    for (const child of layer.removeChildren())
      child.destroy({ children: true, context: true });
}

export function drawnLabels(layer: Container, prefix: string) {
  return layer.children
    .map((child) => child.label ?? '')
    .filter((label) => label.startsWith(prefix))
    .sort()
    .join(',');
}
