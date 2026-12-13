import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { paintAssemblyParts } from './modular/drawing';
import { placedTreeMap } from './tree-map-model';
import type { TreeStudySpecies } from './tree-study-model';
import { treeStudyMaterials } from './tree-study-materials';
import { treeFoliageTexture } from './tree-study-foliage';

export function createTreeMap(
  yaw: number,
  species: TreeStudySpecies = 'oak',
  scale = 1,
) {
  const root = new Container({ label: `tree-map:${species}` }),
    g = new ModelLayer();
  paintAssemblyParts(g, placedTreeMap(yaw, species, scale), true, {
    ...treeStudyMaterials(),
    foliage: treeFoliageTexture(species),
  });
  root.addChild(g);
  return root;
}
