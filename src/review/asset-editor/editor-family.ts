import { readOverrides, recordOwners } from '../../rendering/part-overrides';
import { familyOf, PARAM_FILES } from '../../rendering/param-files';
import type { VariantParams } from '../../rendering/asset-params';
import type { EditorAsset } from './editor-assets';

const families = new Map<string, string | null>();
export const EMPTY_PARAMS: VariantParams = {
  parts: {},
  anchors: {},
  added: [],
};

export function owningFamilies(asset: EditorAsset, variant: string) {
  const params = asset.params?.(variant) ?? null;
  const { owners } = recordOwners(() => asset.parts(variant, params, {}));
  return owners;
}

export function assetFamily(asset: EditorAsset): string | null {
  if (families.has(asset.id)) return families.get(asset.id)!;
  const counts = new Map<string, number>();
  if (asset.available)
    for (const owner of owningFamilies(asset, asset.variants[0].id).values()) {
      const family = familyOf(owner);
      counts.set(family, (counts.get(family) ?? 0) + 1);
    }
  const best = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
  const family = best && PARAM_FILES[best] ? best : null;
  families.set(asset.id, family);
  return family;
}

export const savedOverrides = (family: string | null) =>
  family ? readOverrides(PARAM_FILES[family].data) : {};

export function assetParams(
  asset: EditorAsset,
  variant: string,
): VariantParams {
  const base = asset.params?.(variant) ?? EMPTY_PARAMS;
  return { ...base, overrides: savedOverrides(assetFamily(asset)) };
}
