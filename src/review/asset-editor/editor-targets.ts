import { PART_LIBRARY } from '../../rendering/part-library';
import { PARAM_FILES } from '../../rendering/param-files';
import { editorCatalogue } from './editor-catalogue';
import type { EditorAsset } from './editor-assets';
import { assetFamily, assetParams } from './editor-family';
import { overridable } from './editor-build';

export type EditTarget = {
  file: string;
  variants: string[];
  parts: string[];
  anchors: string[];
  overrides: string[];
};
export type EditTargets = {
  asset: (id: string) => EditTarget | null;
  library: string[];
};

function overrideIds(asset: EditorAsset) {
  const ids = new Set<string>();
  for (const { id } of asset.variants) {
    const found = overridable(asset, id, assetParams(asset, id)).ids;
    for (const key of found.values()) ids.add(key);
  }
  return [...ids].filter((id) => !asset.editableParts.includes(id));
}

export function targetOfAsset(asset: EditorAsset): EditTarget | null {
  const family = assetFamily(asset);
  if (!family) return null;
  const variant = asset.variants[0].id;
  return {
    file: PARAM_FILES[family].file,
    variants: asset.variants.map((v) => v.id),
    parts: asset.editableParts.map((id) => id.slice(asset.partPrefix.length)),
    anchors: asset.editable
      ? Object.keys(asset.anchors(assetParams(asset, variant)))
      : [],
    overrides: overrideIds(asset),
  };
}

export function editTargets(): EditTargets {
  const cache = new Map<string, EditTarget | null>();
  const find = (id: string) => {
    const asset = editorCatalogue().find((a) => a.id === id);
    return asset ? targetOfAsset(asset) : null;
  };
  return {
    asset: (id) => {
      if (!cache.has(id)) cache.set(id, find(id));
      return cache.get(id)!;
    },
    library: Object.keys(PART_LIBRARY),
  };
}
