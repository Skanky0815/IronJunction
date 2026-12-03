import type { Container } from 'pixi.js';
import { definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset } from './asset-lab-state';

type Entry = { key: string; drawing: Container };
type Cache = { entries: Map<string, Entry>; built: number; reused: number };
const caches = new WeakMap<LabView, Cache>();
function natureCache(view: LabView): Cache {
  let cache = caches.get(view);
  if (!cache) {
    cache = { entries: new Map(), built: 0, reused: 0 };
    caches.set(view, cache);
  }
  return cache;
}
const key = (asset: LabAsset) => `${asset.kind}:${asset.angle}`;
export function prepareNatureCache(view: LabView, assets: LabAsset[]) {
  const cache = natureCache(view),
    alive = new Map(assets.map((a) => [a.id, key(a)]));
  cache.built = 0;
  cache.reused = 0;
  for (const [id, entry] of cache.entries) {
    entry.drawing.parent?.removeChild(entry.drawing);
    if (alive.get(id) === entry.key) continue;
    entry.drawing.destroy({ children: true, context: true });
    cache.entries.delete(id);
  }
}
export function restoreNature(view: LabView, asset: LabAsset): boolean {
  const cache = natureCache(view),
    entry = cache.entries.get(asset.id);
  if (!entry) return false;
  if (entry.key !== key(asset)) {
    entry.drawing.destroy({ children: true, context: true });
    cache.entries.delete(asset.id);
    return false;
  }
  entry.drawing.position.set(asset.x, asset.y);
  view.below.addChild(entry.drawing);
  view.hits.set(asset.id, entry.drawing);
  cache.reused++;
  return true;
}
export function retainNature(
  view: LabView,
  asset: LabAsset,
  drawing: Container,
) {
  const d = definition(asset.kind);
  if (d.category !== 'nature') return;
  if (d.object?.variant.endsWith('-model')) {
    drawing.cacheAsTexture({ resolution: 64, antialias: false });
  }
  const cache = natureCache(view);
  cache.entries.set(asset.id, { key: key(asset), drawing });
  cache.built++;
}
export function publishNatureCache(view: LabView) {
  const cache = natureCache(view),
    data = document.documentElement.dataset;
  data.labNatureBuilt = String(cache.built);
  data.labNatureReused = String(cache.reused);
  data.labNatureRetained = String(cache.entries.size);
}
