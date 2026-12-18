import { familyOf } from '../../rendering/param-files';
import type { EditorAsset } from './editor-assets';
import { assetFamily, owningFamilies } from './editor-family';

export type SharedIndex = {
  names: Map<string, Set<string>>;
  assets: Map<string, string[]>;
};
export const emptyIndex = (): SharedIndex => ({
  names: new Map(),
  assets: new Map(),
});
export const localName = (id: string) => id.split(':').slice(1).join(':') || id;

export function indexAsset(index: SharedIndex, asset: EditorAsset) {
  const family = assetFamily(asset);
  if (!family) return;
  index.assets.set(family, [...(index.assets.get(family) ?? []), asset.label]);
  for (const variant of asset.variants)
    for (const [id, owner] of owningFamilies(asset, variant.id)) {
      const f = familyOf(owner);
      if (!index.names.has(f)) index.names.set(f, new Set());
      index.names.get(f)!.add(localName(id));
    }
}

export function sharedWith(index: SharedIndex, family: string, id: string) {
  const name = localName(id);
  return [...index.names]
    .filter(([f, names]) => f !== family && names.has(name))
    .map(([f]) => f);
}

export function buildIndexSlowly(
  assets: EditorAsset[],
  done: (index: SharedIndex) => void,
) {
  const index = emptyIndex(),
    queue = assets.filter((a) => a.available);
  let timer = 0;
  const step = () => {
    const next = queue.shift();
    if (!next) return done(index);
    indexAsset(index, next);
    timer = window.setTimeout(step, 0);
  };
  timer = window.setTimeout(step, 50);
  return () => window.clearTimeout(timer);
}
