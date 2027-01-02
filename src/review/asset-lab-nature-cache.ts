import type { Container } from '../rendering/scene';
import { definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset } from './asset-lab-state';

type Entry = {
  key: string;
  vehicle?: boolean;
  drawing: Container;
  front?: Container;
  foreground?: Container;
};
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
const key = (asset: LabAsset) =>
  `${asset.kind}:${asset.angle}:${asset.signText ?? ''}`;
export function prepareNatureCache(view: LabView, assets: LabAsset[]) {
  const cache = natureCache(view),
    alive = new Map(assets.map((a) => [a.id, key(a)]));
  cache.built = 0;
  cache.reused = 0;
  for (const [id, entry] of cache.entries) {
    entry.drawing.parent?.removeChild(entry.drawing);
    entry.front?.parent?.removeChild(entry.front);
    entry.foreground?.parent?.removeChild(entry.foreground);
    if (alive.get(id) === entry.key && !destroyedEntry(entry)) continue;
    destroyEntry(entry);
    cache.entries.delete(id);
  }
}
export function restoreNature(view: LabView, asset: LabAsset): boolean {
  const cache = natureCache(view),
    entry = cache.entries.get(asset.id);
  if (!entry) return false;
  if (entry.key !== key(asset) || destroyedEntry(entry)) {
    destroyEntry(entry);
    cache.entries.delete(asset.id);
    return false;
  }
  entry.drawing.position.set(asset.x, asset.y);
  (entry.vehicle ? view.cars : view.below).addChild(entry.drawing);
  if (entry.front) {
    entry.front.position.set(asset.x, asset.y);
    view.above.addChild(entry.front);
  }
  if (entry.foreground) {
    entry.foreground.position.set(asset.x, asset.y);
    view.above.addChild(entry.foreground);
  }
  view.hits.set(asset.id, entry.front ?? entry.drawing);
  cache.reused++;
  return true;
}
export function retainNature(
  view: LabView,
  asset: LabAsset,
  drawing: Container,
  front?: Container,
  foreground?: Container,
) {
  const d = definition(asset.kind);
  const building = cacheableModel(d.object?.type);
  if (d.category !== 'nature' && !building) return;
  if (building && !uncachedModel(d.object?.type))
    drawing.cacheAsTexture({ resolution: 64, antialias: true });
  if (d.object?.variant.endsWith('-model')) {
    drawing.cacheAsTexture({ resolution: 64, antialias: false });
  }
  front?.cacheAsTexture({ resolution: 64, antialias: true });
  foreground?.cacheAsTexture({ resolution: 64, antialias: true });
  const cache = natureCache(view);
  cache.entries.set(asset.id, {
    key: key(asset),
    drawing,
    front,
    foreground,
    vehicle: d.category === 'vehicle',
  });
  cache.built++;
}
export function publishNatureCache(view: LabView) {
  const cache = natureCache(view),
    data = document.documentElement.dataset;
  data.labNatureBuilt = String(cache.built);
  data.labNatureReused = String(cache.reused);
  data.labNatureRetained = String(cache.entries.size);
}

export function raiseNatureForeground(view: LabView, id: string) {
  const foreground = natureCache(view).entries.get(id)?.foreground;
  if (foreground) view.above.addChild(foreground);
}

const MODEL_TYPES = [
  'expressCoach',
  'townHouse',
  'workerHouse',
  'pwpost',
  'cc',
  'pw',
  'personnel',
  'sml',
  'p8',
  's9',
  'g3',
  'p31',
  'g1',
  'g2',
  'g41',
  'g42',
  'g43',
  'g51',
  'g54',
  'p1',
  'p2',
  'p32',
  's1',
  's3',
  's4',
  's6',
  's10',
  's101',
  's102',
  'p42',
  'viiiv1',
  's2',
  's7',
  'p7',
  'p10',
  'p6',
  'xiih2',
  'p41',
  'p41o',
  's52o',
  's3o',
  's52',
  's51',
  'g12',
  'g10l',
  'g81',
  's36',
  'xviiih',
  'bay55',
  'g34h',
  'p35n',
  'local',
  'gt44',
  'itv',
  'dii',
  'r33',
  'dxi',
  'ptl',
  't18',
  'vib',
  'wt5',
  'vic',
  't161',
  't11',
  't3',
  'pw3',
  'coach',
  'omk',
  'pw4',
  'hrmz',
  'flatWagon',
  'ssml',
  'gml',
  'iic13',
  'pfw',
  'nm',
  'shortWagon',
  'kessel',
  'v',
  'ot',
  'bierwagen',
  'fischwagen',
  'ommk',
  'g10',
];

function cacheableModel(type?: string) {
  return [
    ...MODEL_TYPES,
    'blockPost',
    'signalBox',
    'sawmill',
    'quarry',
  ].includes(type ?? '');
}

function uncachedModel(type?: string) {
  return MODEL_TYPES.includes(type ?? '');
}

function destroyedEntry(entry: Entry) {
  return (
    entry.drawing.destroyed ||
    entry.front?.destroyed ||
    entry.foreground?.destroyed
  );
}
function destroyEntry(entry: Entry) {
  for (const drawing of [entry.drawing, entry.front, entry.foreground])
    if (drawing && !drawing.destroyed)
      drawing.destroy({ children: true, context: true });
}
