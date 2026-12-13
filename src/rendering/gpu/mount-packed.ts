import { Container } from 'pixi.js';
import type { MaterialPalette } from '../coal-materials';
import type { PackedModel } from './packed-model';
import {
  layerMesh,
  modelPlacement,
  packedGeometry,
  shaderCache,
} from './gpu-model';

export function mountPacked(
  layers: PackedModel,
  materials: MaterialPalette,
  lift = 0,
) {
  const root = new Container({ eventMode: 'none' });
  const shader = shaderCache(modelPlacement(lift), root);
  for (const { arrays, slots, glow, write } of layers)
    root.addChild(
      layerMesh(packedGeometry(arrays), shader(slots, materials, glow), write),
    );
  return root;
}
