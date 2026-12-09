import { createTreeStudy } from './tree-study-drawing';
import { createTreeMap } from './tree-map-drawing';
import { createForestStudy } from './tree-study-forest';
import { createUnderstoryStudy } from './tree-study-understory';
import { loadTreeStudyFoliage } from './tree-study-foliage';
import { loadTreeStudyMaterials } from './tree-study-materials';
import { loadUnderstoryStudy } from './tree-study-understory';
import { loadForestFloor } from './woodland-floor';
import type { TreeStudySpecies } from './tree-study-model';
import type { UnderstoryKind } from './tree-study-understory';

export type VegetationKind =
  TreeStudySpecies | UnderstoryKind | 'oak-autumn' | 'oak-map' | 'forest';
export const VEGETATION_VARIANTS: Record<
  string,
  { kind: VegetationKind; label: string }
> = {
  'oak-model': { kind: 'oak', label: 'Eiche' },
  'oak-autumn-model': { kind: 'oak-autumn', label: 'Eiche · Frühherbst' },
  'oak-map-model': { kind: 'oak-map', label: 'Eiche · 3D für die Karte' },
  'maple-model': { kind: 'maple', label: 'Ahorn' },
  'beech-model': { kind: 'beech', label: 'Buche' },
  'birch-model': { kind: 'birch', label: 'Birke' },
  'spruce-model': { kind: 'spruce', label: 'Fichte' },
  'understory-hazel-model': { kind: 'hazel', label: 'Haselstrauch' },
  'understory-bramble-model': { kind: 'bramble', label: 'Brombeergruppe' },
  'understory-sapling-model': { kind: 'sapling', label: 'Buchenjungwuchs' },
  'woodland-model': {
    kind: 'forest',
    label: 'Mischwald mit Unterwuchs',
  },
};
export async function loadVegetationMaterials() {
  await Promise.all([
    loadTreeStudyFoliage(),
    loadTreeStudyMaterials(),
    loadUnderstoryStudy(),
    loadForestFloor(),
  ]);
}
export function vegetationYaw(kind: VegetationKind, pose: number) {
  return kind === 'forest'
    ? [0.15, 0.66, 1.14, 2.1, 2.65, 3.54, 4.27, 5.63][pose % 8]
    : ((pose % 4) * Math.PI) / 2 + 0.19;
}
export function createVegetationModel(kind: VegetationKind, yaw: number) {
  if (kind === 'forest') return createForestStudy(yaw);
  if (kind === 'oak-map') return createTreeMap(yaw, 'oak');
  if (kind === 'hazel' || kind === 'bramble' || kind === 'sapling')
    return createUnderstoryStudy(yaw, kind);
  return createTreeStudy(
    yaw,
    kind === 'oak-autumn',
    kind === 'oak-autumn' ? 'oak' : kind,
  );
}
