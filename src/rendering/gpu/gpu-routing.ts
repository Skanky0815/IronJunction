import type { Container } from '../scene';
import type { ModelLayer } from '../model-layer';
import type { MaterialPalette } from '../coal-materials';
import { createGpuModel } from './gpu-model';

let scope = 0;
let lift = 0;
const models = new WeakMap<ModelLayer, ReturnType<typeof createGpuModel>>();

export function gpuScope<T>(run: () => T): T {
  scope++;
  try {
    return run();
  } finally {
    scope--;
  }
}

export const gpuActive = () => scope > 0;

export function gpuLift<T>(height: number, run: () => T): T {
  const outer = lift;
  lift = height;
  try {
    return run();
  } finally {
    lift = outer;
  }
}
export const currentLift = () => lift;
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

export function gpuTarget(g: ModelLayer, materials: MaterialPalette) {
  const known = models.get(g);
  if (known || !scope) return known ?? null;
  const model = createGpuModel(materials, lift);
  g.addChild(model.root);
  models.set(g, model);
  return model;
}

export const gpuModelOf = (g: ModelLayer) => models.get(g);

export function cacheFlat(target: Container) {
  if (!scope) target.cacheAsTexture({ resolution: 64, antialias: true });
}
