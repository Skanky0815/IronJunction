import type { TreeStudySpecies } from './tree-study-model';

export const treeTrunkWidth = (species: TreeStudySpecies) =>
  species === 'birch' ? 0.42 : species === 'spruce' ? 0.64 : 0.74;
export const treeTrunkHeight = (species: TreeStudySpecies) =>
  species === 'spruce' ? 1.5 : species === 'birch' ? 1.12 : 1;
