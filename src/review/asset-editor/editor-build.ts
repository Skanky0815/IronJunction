import type { PlacedPart } from '../../rendering/modular/assembly';
import type { VariantParams } from '../../rendering/asset-params';
import {
  recordOwners,
  withPartOverrides,
} from '../../rendering/part-overrides';
import { familyOf } from '../../rendering/param-files';
import type { AnimationValues, EditorAsset } from './editor-assets';
import { assetFamily } from './editor-family';
import { editablePlacement, placementsOf } from './editor-override';
import type { Placements } from './editor-override';

function safeParts(
  asset: EditorAsset,
  variant: string,
  params: VariantParams | null,
  animation: AnimationValues,
): PlacedPart[] {
  try {
    return asset.parts(variant, params, animation);
  } catch {
    return [];
  }
}

export function buildParts(
  asset: EditorAsset,
  variant: string,
  params: VariantParams | null,
  animation: AnimationValues,
) {
  const family = assetFamily(asset);
  const run = () => safeParts(asset, variant, params, animation);
  return family
    ? withPartOverrides(family, params?.overrides ?? {}, run)
    : run();
}

export function overridable(
  asset: EditorAsset,
  variant: string,
  params: VariantParams | null,
): { placements: Placements; ids: Set<string> } {
  const family = assetFamily(asset);
  if (!family) return { placements: new Map(), ids: new Set() };
  const { value, owners } = recordOwners(() =>
    withPartOverrides(family, {}, () => safeParts(asset, variant, params, {})),
  );
  const own = value.filter((p) => familyOf(owners.get(p.id) ?? '') === family);
  const placements = placementsOf(own);
  const ids = [...placements].filter(([, p]) => editablePlacement(p));
  return { placements, ids: new Set(ids.map(([id]) => id)) };
}
