import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import { bufferStopParts } from './buffer-stop-model';
import { paintAssemblyParts } from './modular/drawing';

export function createBufferStop(
  yaw: number,
  materials: MaterialPalette = {},
  withBoard = true,
) {
  const root = new Container({ label: 'buffer-stop:country-railway' });
  const g = new ModelLayer();
  paintAssemblyParts(
    g,
    bufferStopParts(yaw, withBoard),
    true,
    materials,
    true,
    false,
  );
  root.addChild(g);
  return root;
}
