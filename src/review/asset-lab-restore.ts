import { p8Comparisons } from './asset-lab-p8';
import { expressComparisons } from './asset-lab-express';
import { ccComparisons } from './asset-lab-cc';
import { pwComparisons } from './asset-lab-pw';
import { definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
export function restoredAssets(
  assets: LabAsset[],
  labels: Record<string, string>,
) {
  for (const asset of assets) labels[asset.kind] = definition(asset.kind).label;
  return p8Comparisons(
    expressComparisons(ccComparisons(pwComparisons(assets))),
  );
}
