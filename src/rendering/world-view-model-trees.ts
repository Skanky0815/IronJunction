import type { Container } from 'pixi.js';
import type { TreeStudySpecies } from './tree-study-model';
import type { TreeLod } from './tree-map-model';
import { vegetationYaw } from './vegetation-model';
import type { VegetationSite } from './vegetation-layout';
import type { WorldContext } from './world-view-types';
import type { ClearingSite } from './world-view-clearing';
import { treeDetail } from './trees/tree-detail-option';
import { MODEL_SPECIES } from './trees/model-species';
import { createTreeModel } from './trees/tree-templates';

export { scaleBucket } from './trees/tree-templates';
export type ModelTree = ClearingSite & { object: Container };

const planted = new WeakMap<Container, Set<ModelTree>>();

export const isModelled = (site: VegetationSite) =>
  MODEL_SPECIES.includes(site.kind);
export const modelTreesOf = (layer: Container) => [
  ...(planted.get(layer) ?? []),
];

export function modelTreeSet(ctx: WorldContext) {
  let set = planted.get(ctx.layers.woodland);
  if (!set) {
    set = new Set();
    planted.set(ctx.layers.woodland, set);
  }
  return set;
}

export function modelTreesWanted(ctx: WorldContext) {
  return (ctx.props.current.trees ?? treeDetail()) !== 'flat';
}

export function plantModelTree(
  ctx: WorldContext,
  site: VegetationSite,
  lod: TreeLod = 'full',
): ModelTree {
  const species = site.kind as TreeStudySpecies,
    object = createTreeModel({
      species,
      x: site.x,
      y: site.y,
      scale: site.scale,
      yaw: vegetationYaw(species, site.pose),
      lod,
    });
  ctx.layers.world.addChild(object);
  const box = ctx.vegetation.prototype(site.kind, site.pose).bounds,
    tree = { x: site.x, y: site.y, scale: site.scale, box, object };
  modelTreeSet(ctx).add(tree);
  return tree;
}

export function removeModelTree(ctx: WorldContext, tree: ModelTree) {
  modelTreeSet(ctx).delete(tree);
  tree.object.destroy({ children: true });
}

export function plantModelTrees(ctx: WorldContext, single: VegetationSite[]) {
  if (!modelTreesWanted(ctx)) return single;
  const trees = single.filter(isModelled);
  for (const site of trees) plantModelTree(ctx, site);
  ctx.element.dataset.modelTreeCount = String(trees.length);
  return single.filter((s) => !isModelled(s));
}
