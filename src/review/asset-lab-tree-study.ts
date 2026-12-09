import type { LabAsset } from './asset-lab-state';
export const treeStudySetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'tree-study';
export function treeStudyDefaults(): LabAsset[] {
  return [
    { id: 'B01', kind: 'tree:oak-model', x: -6, y: -14, angle: 0 },
    { id: 'B02', kind: 'tree:oak-map-model', x: -17, y: -14, angle: 0 },
    { id: 'C01', kind: 'tree:oak-autumn-model', x: 5, y: -14, angle: 0.6 },
    { id: 'E01', kind: 'tree:maple-model', x: -17, y: 0, angle: 0.2 },
    { id: 'F01', kind: 'tree:beech-model', x: -6, y: 0, angle: 0.5 },
    { id: 'G01', kind: 'tree:spruce-model', x: 5, y: 0, angle: 0.2 },
    { id: 'H01', kind: 'tree:birch-model', x: 16, y: 0, angle: 0.5 },
    { id: 'I01', kind: 'tree:understory-hazel-model', x: 10, y: 9, angle: 0 },
    {
      id: 'J01',
      kind: 'tree:understory-bramble-model',
      x: 16,
      y: 10,
      angle: 0.6,
    },
    {
      id: 'K01',
      kind: 'tree:understory-sapling-model',
      x: 21,
      y: 9,
      angle: 0.3,
    },
    { id: 'D01', kind: 'forest:woodland-model', x: -2, y: 20, angle: 0 },
    { id: 'R01', kind: 'interlocking', x: 15, y: 20, angle: 0 },
    { id: 'T01', kind: 't3', x: 16, y: -14, angle: 0 },
  ];
}
