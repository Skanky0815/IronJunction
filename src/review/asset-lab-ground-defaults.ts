import { terrainSetup, terrainDefaults } from './asset-lab-terrain';
import type { LabAsset } from './asset-lab-state';
export function groundDefaults(): LabAsset[] {
  if (terrainSetup()) return terrainDefaults();
  return ['building', 'coal', 'water'].map((kind, i) => ({
    id: `M0${i + 1}`,
    kind: `ground-${kind}-matrix`,
    x: -12 + i * 9,
    y: -6,
    angle: 0,
  }));
}
