import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { placeAssembly } from './modular/assembly';
import type { MaterialPalette } from './coal-materials';
import { paintAssemblyInOrder } from './modular/drawing';
import { flowerBoxPart } from './flower-box-model';
import type { FlowerColor } from './flower-box-model';
export type { FlowerColor } from './flower-box-model';

export function createFlowerBox(
  color: FlowerColor = 'red',
  angle = 0,
  materials: MaterialPalette = {},
) {
  const object = new Container(),
    g = new ModelLayer();
  const parts = placeAssembly(
    { id: 'flowers', parts: [{ ...flowerBoxPart(color), yaw: angle }] },
    {},
  );
  paintAssemblyInOrder(g, parts, materials);
  object.addChild(g);
  object.label = `scenery:flowers:${color}`;
  return object;
}
