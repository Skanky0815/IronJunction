import { Container } from 'pixi.js';
import { point, transform } from './modular/assembly';
import { createTreeStudy } from './tree-study-drawing';
import type { TreeStudySpecies } from './tree-study-model';
import { createUnderstoryStudy } from './tree-study-understory';

const species: TreeStudySpecies[] = [
  'spruce',
  'oak',
  'birch',
  'beech',
  'maple',
];
export const FOREST_TREE_COUNT = 23;
export const FOREST_UNDERSTORY_COUNT = 7;

export function createForestStudy(yaw: number) {
  const root = new Container();
  root.sortableChildren = true;
  const trees = forestPositions(yaw);
  for (const { i, position, size } of trees) {
    const tree = forestTree(i, yaw);
    tree.position.set(position.x, position.y);
    tree.zIndex = position.y;
    tree.scale.set(size);
    root.addChild(tree);
  }
  addForestUnderstory(root, yaw);
  root.label = 'tree-study:forest:non-final';
  return root;
}
function forestPositions(yaw: number) {
  return Array.from({ length: FOREST_TREE_COUNT }, (_, i) => {
    const radius = Math.sqrt((i + 0.5) / FOREST_TREE_COUNT),
      angle = i * 2.399963;
    const position = transform(
      point(
        Math.cos(angle) * radius * 10 + 0.45 * Math.sin(i * 1.7),
        Math.sin(angle) * radius * 6 + 0.45 * Math.cos(i * 2.3),
      ),
      point(),
      yaw,
    );
    return { i, position, size: 0.76 + 0.22 * (0.5 + 0.5 * Math.sin(i * 1.9)) };
  }).sort((a, b) => a.position.y - b.position.y);
}
function addForestUnderstory(root: Container, yaw: number) {
  const spots = [
    [-9, 6],
    [-4, 7],
    [2, 6],
    [8, 5],
    [-8, -3],
    [0, -4],
    [6, 0],
  ];
  for (const [i, [x, y]] of spots.entries()) {
    const p = transform(point(x, y), point(), yaw);
    const shrub = createUnderstoryStudy(
      yaw + i * 1.4,
      i % 3 === 0 ? 'hazel' : i % 3 === 1 ? 'bramble' : 'sapling',
    );
    shrub.position.set(p.x, p.y);
    shrub.zIndex = p.y;
    root.addChild(shrub);
  }
}
function forestTree(i: number, yaw: number) {
  const kind = species[(i * 3 + Math.floor(i / 5)) % species.length];
  return createTreeStudy(
    yaw + i * 2.399963,
    kind === 'oak' && i % 2 === 0,
    kind,
  );
}
