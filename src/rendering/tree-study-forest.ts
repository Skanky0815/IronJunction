import { Container } from 'pixi.js';
import { point, transform } from './modular/assembly';
import { createTreeStudy } from './tree-study-drawing';
import type { TreeStudySpecies } from './tree-study-model';
import { createUnderstoryStudy } from './tree-study-understory';
import type { UnderstoryKind } from './tree-study-understory';

const species: TreeStudySpecies[] = [
  'spruce',
  'oak',
  'birch',
  'beech',
  'maple',
];
export const FOREST_TREE_COUNT = 23;
export const FOREST_UNDERSTORY_COUNT = 7;

export type ForestMember = {
  kind: TreeStudySpecies | UnderstoryKind;
  autumn: boolean;
  x: number;
  y: number;
  size: number;
  yaw: number;
};

export function createForestStudy(yaw: number) {
  const root = new Container();
  root.sortableChildren = true;
  for (const m of forestLayout(yaw)) {
    const model =
      m.kind === 'hazel' || m.kind === 'bramble' || m.kind === 'sapling'
        ? createUnderstoryStudy(m.yaw, m.kind)
        : createTreeStudy(m.yaw, m.autumn, m.kind);
    model.position.set(m.x, m.y);
    model.zIndex = m.y;
    model.scale.set(m.size);
    root.addChild(model);
  }
  root.label = 'tree-study:forest:non-final';
  return root;
}

export function forestLayout(yaw: number): ForestMember[] {
  return [...forestTrees(yaw), ...forestUnderstory(yaw)];
}

function forestTrees(yaw: number): ForestMember[] {
  return Array.from({ length: FOREST_TREE_COUNT }, (_, i) => {
    const radius = Math.sqrt((i + 0.5) / FOREST_TREE_COUNT),
      angle = i * 2.399963,
      kind = species[(i * 3 + Math.floor(i / 5)) % species.length];
    const p = transform(
      point(
        Math.cos(angle) * radius * 10 + 0.45 * Math.sin(i * 1.7),
        Math.sin(angle) * radius * 6 + 0.45 * Math.cos(i * 2.3),
      ),
      point(),
      yaw,
    );
    return {
      kind,
      autumn: kind === 'oak' && i % 2 === 0,
      x: p.x,
      y: p.y,
      size: 0.76 + 0.22 * (0.5 + 0.5 * Math.sin(i * 1.9)),
      yaw: yaw + i * 2.399963,
    };
  });
}

const UNDERSTORY = [
  [-9, 6],
  [-4, 7],
  [2, 6],
  [8, 5],
  [-8, -3],
  [0, -4],
  [6, 0],
];
const SHRUBS: UnderstoryKind[] = ['hazel', 'bramble', 'sapling'];

function forestUnderstory(yaw: number): ForestMember[] {
  return UNDERSTORY.map(([x, y], i) => {
    const p = transform(point(x, y), point(), yaw);
    return {
      kind: SHRUBS[i % 3],
      autumn: false,
      x: p.x,
      y: p.y,
      size: 1,
      yaw: yaw + i * 1.4,
    };
  });
}
