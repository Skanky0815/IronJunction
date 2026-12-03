import { distantLayers, distantLayerOrdered } from './distant-signal-parts';
import { Container, Graphics } from 'pixi.js';
import { paintAssemblyParts, paintAssemblyInOrder } from './modular/drawing';
import { turnSignalParts } from './semaphore-model';
import { distantStructure } from './distant-signal-model';
import { distantFold } from './distant-signal-disc';
import type { MaterialPalette } from './coal-materials';
import type { Part } from './modular/assembly';

export function createDistant(
  yaw: number,
  mirrored: boolean,
  materials: MaterialPalette = {},
) {
  const root = new Container(),
    fixed = distantStructure();
  const graphics = distantLayers(0, fixed).map((parts) => {
    const g = new Graphics();
    paintLayer(g, parts, yaw, materials);
    root.addChild(g);
    return g;
  });
  const paint = (angle: number) => {
    const layers = distantLayers(angle, fixed);
    for (const i of [0, 2, 3])
      paintLayer(graphics[i], layers[i], yaw, materials);
  };
  root.scale.x = mirrored ? -1 : 1;
  root.label = `distant:${mirrored ? 'mirrored' : 'normal'}`;
  return { root, paint };
}
export function createDistantPreview(
  clear: boolean,
  elapsed: number | null,
  yaw: number,
  mirrored: boolean,
  materials: MaterialPalette,
) {
  const drawing = createDistant(yaw, mirrored, materials);
  drawing.paint(distantFold(clear, elapsed));
  drawing.root.label += ':' + (clear ? 'proceed' : 'halt');
  return drawing.root;
}

function paintLayer(
  g: Graphics,
  parts: Part[],
  yaw: number,
  materials: MaterialPalette,
) {
  const placed = turnSignalParts(parts, yaw);
  if (distantLayerOrdered(parts))
    return paintAssemblyInOrder(g, placed, materials);
  paintAssemblyParts(g, placed, true, materials, true, false);
}
