import { createLegends } from './lettering/lettering';
import { mastPlate } from './signal-plates';
import { distantLayers, distantLayerOrdered } from './distant-signal-parts';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { paintAssemblyParts, paintAssemblyInOrder } from './modular/drawing';
import { signalYawLabel, turnSignalParts } from './semaphore-model';
import { distantStructure } from './distant-signal-model';
import { distantFold } from './distant-signal-disc';
import type { MaterialPalette } from './coal-materials';
import type { Part } from './modular/assembly';

export function createDistant(
  yaw: number,
  materials: MaterialPalette = {},
  designation = '',
) {
  const root = new Container(),
    plate = mastPlate(designation, true, yaw),
    fixed = [...distantStructure(), ...plate.parts];
  const graphics = distantLayers(0, fixed).map((parts) => {
    const g = new ModelLayer();
    paintLayer(g, parts, yaw, materials);
    root.addChild(g);
    return g;
  });
  const legends = createLegends(root);
  legends.add(plate.legend, plate.spec);
  legends.mount();
  const paint = (angle: number) => {
    const layers = distantLayers(angle, fixed);
    for (const i of [0, 2, 3])
      paintLayer(graphics[i], layers[i], yaw, materials);
  };
  root.label = `distant:${signalYawLabel(yaw)}`;
  return { root, paint };
}
export function createDistantPreview(
  clear: boolean,
  elapsed: number | null,
  yaw: number,
  materials: MaterialPalette,
  designation: string,
) {
  const drawing = createDistant(yaw, materials, designation);
  drawing.paint(distantFold(clear, elapsed));
  drawing.root.label += ':' + (clear ? 'proceed' : 'halt');
  return drawing.root;
}

function paintLayer(
  g: ModelLayer,
  parts: Part[],
  yaw: number,
  materials: MaterialPalette,
) {
  const placed = turnSignalParts(parts, yaw);
  if (distantLayerOrdered(parts))
    return paintAssemblyInOrder(g, placed, materials);
  paintAssemblyParts(g, placed, true, materials, true, false);
}
