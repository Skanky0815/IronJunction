import type { Container } from '../scene';
import { hideModelledCards } from '../gpu/gpu-vegetation';
import { HEIGHT_SLANT, viewElevation } from '../modular/assembly';
import type { TreeLod } from '../tree-map-model';
import { siteGrid, sitesNear } from '../vegetation-visibility';
import type { VegetationSite } from '../vegetation-layout';
import type { WorldContext } from '../world-view-types';
import { plantModelTree, removeModelTree } from '../world-view-model-trees';
import type { ModelTree } from '../world-view-model-trees';
import { treeDetail } from './tree-detail-option';
import type { TreeDetail } from './tree-detail-option';

export const FOREST_REACH: Record<
  Exclude<TreeDetail, 'flat'>,
  { full: number; mid: number; most: number }
> = {
  near: { full: 40, mid: 110, most: 3000 },
  far: { full: 70, mid: 200, most: 7000 },
};
export const MAX_TILT_REACH = 2.5;
const BUDGET = 300;
type Point = { x: number; y: number };
type Live = { lod: TreeLod; tree: ModelTree };
type Reach = { full: number; mid: number; most: number };
const loaders = new WeakMap<Container, (centre: Point) => boolean>();

export function tiltReach(elevation: number) {
  const slant = Math.cos(elevation) / Math.sin(elevation);
  return Math.min(MAX_TILT_REACH, Math.max(1, slant / HEIGHT_SLANT));
}

export function lodAt(distance: number, reach: Reach): TreeLod | null {
  if (distance < reach.full) return 'full';
  return distance < reach.mid ? 'mid' : null;
}

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

function wanted(
  grid: ReturnType<typeof siteGrid<VegetationSite>>,
  centre: Point,
  reach: Reach,
) {
  const r = reach.mid;
  return sitesNear(grid, {
    left: centre.x - r,
    right: centre.x + r,
    top: centre.y - r,
    bottom: centre.y + r,
  })
    .map((site) => ({ site, d: distance(site, centre) }))
    .filter(({ d }) => d < r)
    .sort((a, b) => a.d - b.d)
    .slice(0, reach.most);
}

function apply(
  ctx: WorldContext,
  live: Map<VegetationSite, Live>,
  want: { site: VegetationSite; d: number }[],
  reach: Reach,
) {
  const keep = new Set(want.map((w) => w.site));
  for (const [site, entry] of live)
    if (!keep.has(site)) {
      removeModelTree(ctx, entry.tree);
      live.delete(site);
    }
  let built = 0;
  for (const { site, d } of want) {
    const lod = lodAt(d, reach)!,
      entry = live.get(site);
    if (entry?.lod === lod) continue;
    if (built++ >= BUDGET) break;
    if (entry) removeModelTree(ctx, entry.tree);
    live.set(site, { lod, tree: plantModelTree(ctx, site, lod) });
  }
  return built > 0;
}

const STEP = 4;

function settled(
  last: { x: number; y: number; e: number },
  centre: Point,
  e: number,
) {
  return distance(last, centre) < STEP && Math.abs(last.e - e) < 1e-3;
}

export function createForestLoader(ctx: WorldContext, sites: VegetationSite[]) {
  const detail = ctx.props.current.trees ?? treeDetail(),
    base = FOREST_REACH[detail === 'far' ? 'far' : 'near'],
    grid = siteGrid(sites),
    live = new Map<VegetationSite, Live>(),
    last = { x: Infinity, y: Infinity, e: 0, pending: false };
  loaders.set(ctx.layers.woodland, (centre) => {
    const e = ctx.props.current.cabLook ? 0 : viewElevation();
    if (!last.pending && settled(last, centre, e)) return false;
    Object.assign(last, { x: centre.x, y: centre.y, e });
    const reach =
        e === 0
          ? { ...base, full: 50, mid: 150 }
          : { ...base, mid: base.mid * tiltReach(e) },
      want = wanted(grid, centre, reach),
      capped = want.length >= reach.most;
    hideModelledCards(
      centre.x,
      centre.y,
      capped ? want[want.length - 1].d : reach.mid,
    );
    last.pending = apply(ctx, live, want, reach);
    ctx.element.dataset.modelWoodlandCount = String(live.size);
    return last.pending;
  });
}

export function loadForestModels(ctx: WorldContext, centre: Point) {
  return loaders.get(ctx.layers.woodland)?.(centre) ?? false;
}
