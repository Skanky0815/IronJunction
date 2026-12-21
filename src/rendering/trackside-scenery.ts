import type { TracksideTrees } from '../levels/scenery';
import { TELEGRAPH, telegraphParts } from './telegraph-line';
import { point, placeAssembly } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { createGpuModel } from './gpu/gpu-model';
import { createGpuStaticTemplate } from './gpu/gpu-static-template';
import { treeStudyMaterials } from './tree-study-materials';
import { treeFoliageTexture } from './tree-study-foliage';
import { placedTreeMap } from './tree-map-model';
import { createTreeModel } from './trees/tree-templates';
import type { WorldContext } from './world-view-types';

function wires(
  ctx: WorldContext,
  a: number,
  b: number,
  y: number,
  height: number,
) {
  const line = Array.from(
    { length: Math.floor((b - a) / TELEGRAPH.spacing) + 1 },
    (_, i) => ({ x: a + i * TELEGRAPH.spacing, y, angle: 0 }),
  );
  const model = createGpuModel(townPalette(ctx), height);
  model.setFaces(
    assemblyFaces(
      placeAssembly({ id: 'rural-telegraph', parts: telegraphParts(line) }, {}),
    ),
  );
  ctx.layers.scenery.addChild(model.root);
}
function townPalette(ctx: WorldContext) {
  return { ...ctx.artwork.coal, ...ctx.artwork.platform };
}

function highTree(i: number, { species, height }: TracksideTrees) {
  const kind = species[i % species.length];
  const tree = placedTreeMap(0, kind, 0.72 + 0.1 * (i % 5), 'mid');
  const parts = tree.map((p) => ({
    ...p,
    position: point(p.position.x, p.position.y, p.position.z + height - 0.06),
  }));
  return createGpuStaticTemplate(assemblyFaces(parts), {
    ...treeStudyMaterials(),
    foliage: treeFoliageTexture(kind),
  });
}
export function lineScenery(ctx: WorldContext, belt: TracksideTrees) {
  const { species } = belt;
  const high = Array.from({ length: 12 }, (_, i) => highTree(i, belt));
  belt.trees.forEach((p, i) => {
    if (p.y > belt.divide) {
      ctx.layers.scenery.addChild(
        createTreeModel({
          ...p,
          species: species[i % species.length],
          scale: 0.7 + (i % 5) * 0.1,
          yaw: i * 2.39,
          lod: 'mid',
        }),
      );
      return;
    }
    const model = high[i % high.length]();
    model.place(p.x, p.y, i * 2.39);
    model.root.position.set(p.x, p.y);
    ctx.layers.scenery.addChild(model.root);
  });
  for (const { from, to, y } of belt.wires)
    wires(ctx, from, to, y, belt.height);
}
