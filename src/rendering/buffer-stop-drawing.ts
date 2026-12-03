import { Container, Graphics } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { bufferStopParts } from './buffer-stop-model';
import { paintAssemblyParts } from './modular/drawing';

export function createBufferStop(
  yaw: number,
  materials: MaterialPalette = {},
  withBoard = true,
) {
  const root = new Container({ label: 'buffer-stop:country-railway' });
  const g = new Graphics();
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
