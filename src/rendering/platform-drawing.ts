import { Graphics, Container } from './scene';
import { ModelLayer } from './model-layer';
import { assemblyAnchor, project } from './modular/assembly';
import { paintAssemblyParts, paintAssemblyInOrder } from './modular/drawing';
import { placedPlatformParts, orderedPlatform } from './platform-model';
import type { PlatformPlacement } from './platform-model';
import type { MaterialPalette } from './coal-materials';
import { platformPaintLayers } from './platform-paint-layers';
import type { PlacedPart } from './modular/assembly';

export function createPlatformObject(
  p: PlatformPlacement,
  materials: MaterialPalette = {},
) {
  const object = new Container();
  const parts = placedPlatformParts(p);
  const light = assemblyAnchor(parts, 'lamp', 'light');
  if (p.lit && light) {
    const glow = new Graphics(),
      q = project(light);
    for (let i = 5; i >= 1; i--)
      glow.circle(q.x, q.y, i * 0.13).fill({ color: 0xffd185, alpha: 0.035 });
    object.addChild(glow);
  }
  drawPlatformLayers(object, parts, materials);
  object.label = `scenery:platform:${p.kind}${p.kind === 'lamp' ? (p.lit ? ':on' : ':off') : ''}`;
  return object;
}

function drawPlatformLayers(
  object: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
) {
  for (const [index, layer] of platformPaintLayers(parts).entries()) {
    const g = new ModelLayer();
    if (index === 1 && parts.some((p) => p.id === 'hut'))
      paintAssemblyInOrder(g, layer, materials);
    else paintAssemblyParts(g, layer, true, materials, true, false);
    object.addChild(g);
  }
}

export function addStationPlatform(
  layer: Container,
  placements: PlatformPlacement[],
  materials: MaterialPalette,
) {
  for (const p of orderedPlatform(placements)) {
    const object = createPlatformObject(
      { ...p, origin: { x: 0, y: 0, z: p.origin.z } },
      materials,
    );
    object.position.set(p.origin.x, p.origin.y);
    layer.addChild(object);
  }
}
