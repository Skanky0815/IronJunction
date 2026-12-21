import type { Point } from '../shared/types';
import { createTreeModel } from './trees/tree-templates';
import { treeFoliageTexture } from './tree-study-foliage';
import { treeStudyMaterials } from './tree-study-materials';
import { placedTreeMap } from './tree-map-model';
import { createGpuModel } from './gpu/gpu-model';
import { assemblyFaces } from './modular/mesh';
import type { WorldContext } from './world-view-types';

const species = ['birch', 'maple', 'oak', 'birch', 'beech'] as const;
export function plant(ctx: WorldContext, p: Point, i: number, z = 0, size = 1) {
  const kind = species[i % species.length],
    scale = size * [0.9, 1, 0.8, 1.1, 0.9][i % 5],
    yaw = i * 2.39;
  if (z <= 0.02) {
    ctx.layers.world.addChild(
      createTreeModel({ ...p, species: kind, scale, yaw, lod: 'full' }),
    );
    return;
  }
  const model = createGpuModel(
    { ...treeStudyMaterials(), foliage: treeFoliageTexture(kind) },
    z - 0.09,
  );
  model.setFaces(assemblyFaces(placedTreeMap(0, kind, scale, 'full')));
  model.place(p.x, p.y, yaw);
  model.root.position.set(p.x, p.y);
  ctx.layers.scenery.addChild(model.root);
}
