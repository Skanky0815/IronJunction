import type { Container, Graphics } from 'pixi.js';
import type { MaterialPalette } from '../coal-materials';
import { createGpuModel } from './gpu-model';

let scope = 0;
const models = new WeakMap<Graphics, ReturnType<typeof createGpuModel>>();

export function gpuScope<T>(run: () => T): T {
  scope++;
  try {
    return run();
  } finally {
    scope--;
  }
}

export const gpuActive = () => scope > 0;
export const facesCamera = (angle: number) =>
  scope > 0 || Math.cos(angle) > 1e-6;

export function withoutGpu<T>(run: () => T): T {
  const outer = scope;
  scope = 0;
  try {
    return run();
  } finally {
    scope = outer;
  }
}

export function gpuTarget(g: Graphics, materials: MaterialPalette) {
  const known = models.get(g);
  if (known || !scope) return known ?? null;
  const model = createGpuModel(materials);
  g.addChild(model.root);
  models.set(g, model);
  return model;
}

export const gpuModelOf = (g: Graphics) => models.get(g);

export function cacheFlat(target: Container) {
  if (!scope) target.cacheAsTexture({ resolution: 64, antialias: true });
}
