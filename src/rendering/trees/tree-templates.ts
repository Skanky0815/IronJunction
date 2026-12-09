import type { Container } from 'pixi.js';
import { createGpuStaticTemplate } from '../gpu/gpu-static-template';
import { assemblyFaces } from '../modular/mesh';
import { placedTreeMap } from '../tree-map-model';
import type { TreeLod } from '../tree-map-model';
import type { TreeStudySpecies } from '../tree-study-model';
import { treeStudyMaterials } from '../tree-study-materials';
import { treeFoliageTexture } from '../tree-study-foliage';

type Create = ReturnType<typeof createGpuStaticTemplate>;
type Template = { create: Create; keeper: Container };
const SCALE_STEP = 0.1;
const templates = new Map<string, Template>();

export const scaleBucket = (scale: number) =>
  Math.round(scale / SCALE_STEP) * SCALE_STEP;

function template(species: TreeStudySpecies, scale: number, lod: TreeLod) {
  const id = `${species}/${scale.toFixed(1)}/${lod}`;
  let found = templates.get(id);
  if (!found) {
    const create = createGpuStaticTemplate(
      assemblyFaces(placedTreeMap(0, species, scale, lod)),
      { ...treeStudyMaterials(), foliage: treeFoliageTexture(species) },
    );
    found = { create, keeper: create().root };
    templates.set(id, found);
  }
  return found.create;
}

export type TreeSpot = {
  species: TreeStudySpecies;
  x: number;
  y: number;
  scale: number;
  yaw: number;
  lod?: TreeLod;
};

export function createTreeModel(spot: TreeSpot) {
  const model = template(
    spot.species,
    scaleBucket(spot.scale),
    spot.lod ?? 'full',
  )();
  model.place(spot.x, spot.y, spot.yaw);
  model.root.position.set(spot.x, spot.y);
  model.root.eventMode = 'none';
  model.root.label = `scenery:tree:${spot.species}`;
  return model.root;
}

export function releaseTreeTemplates() {
  for (const { keeper } of templates.values()) keeper.destroy();
  templates.clear();
}
