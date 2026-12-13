import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { paintAssemblyParts } from './modular/drawing';
import { placeAssembly } from './modular/assembly';
import { treeStudyParts } from './tree-study-model';
import type { TreeStudySpecies } from './tree-study-model';
import { treeStudyMaterials } from './tree-study-materials';
import { birchBark } from './tree-study-birch';
import type { Part } from './modular/assembly';
import { addTreeStudyFoliage, hasTreeStudyFoliage } from './tree-study-foliage';
export function createTreeStudy(
  yaw: number,
  autumn = false,
  species: TreeStudySpecies = 'oak',
) {
  const root = new Container(),
    g = new ModelLayer();
  paintAssemblyParts(
    g,
    placedTree(yaw, species),
    true,
    treeStudyMaterials(),
    false,
  );
  root.addChild(g);
  addTreeStudyFoliage(root, yaw, autumn, species);
  root.label = `tree-study:${species}:non-final`;
  return root;
}
function placedTree(yaw: number, species: TreeStudySpecies) {
  const wood = treeStudyParts(!hasTreeStudyFoliage(species), species).map(
    (part) => ({
      ...part,
      parent: 'root',
      shapes: woodMaterial(part, species),
    }),
  );
  return placeAssembly(
    {
      id: 'tree-study',
      parts: [
        { id: 'root', origin: { x: 0, y: 0, z: 0 }, yaw, shapes: [] },
        ...wood,
      ],
    },
    {},
  );
}
export function woodMaterial(part: Part, species: TreeStudySpecies) {
  if (species === 'birch' && part.id === 'trunk') return birchBark(part.shapes);
  if (
    ['beech', 'birch'].includes(species) &&
    ['trunk', 'branches'].includes(part.id)
  ) {
    return part.shapes.map((s) => ({
      ...s,
      color: species === 'birch' ? 0xaaa597 : 0x99978c,
      material: undefined,
    }));
  }
  return part.shapes;
}
