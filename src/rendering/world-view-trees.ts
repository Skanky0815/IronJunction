import { registerVegetationSites } from './vegetation-visibility';
import { registerClearingSites } from './world-view-clearing';
import { siteBuffer, vegetationLayer } from './gpu/gpu-vegetation';
import type { CardGroup } from './gpu/gpu-vegetation';
import { BAKE_ELEVATIONS } from './vegetation-orientation';
import type { VegetationKind } from './vegetation-model';
import { addCanopy, addTreeCards, capturesModels } from './three/model-engine';
import { canopySites, splitShadowTrees } from './vegetation-shadows';
import { cameraBounds } from './camera-bounds';
import { vegetationExclusions } from './vegetation-exclusions';
import { planVegetation, vegetationArea } from './vegetation-layout';
import type { VegetationSite } from './vegetation-layout';
import { expandForests } from './vegetation-forest';
import { scenePlan } from './scene-mode';
import { vegetationFootprint } from './vegetation-layout';
import type { WorldContext } from './world-view-types';
import {
  FOREST_TREE_COUNT,
  FOREST_UNDERSTORY_COUNT,
} from './tree-study-forest';
import { terrainTextures } from './terrain/terrain-materials';
import { modelTreesWanted, plantModelTrees } from './world-view-model-trees';
import { createForestLoader } from './trees/forest-loader';
import { woodlandFloorSites } from './terrain/map-terrain';

export function planWoodland(ctx: WorldContext) {
  const bounds = cameraBounds(ctx.network);
  const area = vegetationArea(bounds);
  const sites = planVegetation(
    ctx.props.current.state.seed,
    area,
    vegetationExclusions(ctx.network),
  );
  for (const tree of scenePlan(ctx.network)?.forestBelts ?? [])
    sites.push({
      ...tree,
      kind: 'forest',
      bounds: vegetationFootprint('forest', tree.x, tree.y, tree.scale),
    });
  return sites;
}

export function* plantWoodland(ctx: WorldContext, sites: VegetationSite[]) {
  const started = performance.now();
  const modelled = capturesModels() && modelTreesWanted(ctx);
  const trees = [...expandForests(sites, modelled), ...settlementTrees(ctx)];
  yield;
  yield* bakeCards(ctx, trees);
  const shown = capturesModels() ? handShadowTrees(ctx, trees, sites) : trees;
  yield;
  if (modelled)
    createForestLoader(
      ctx,
      shown.filter((t) => t.modelled),
    );
  ctx.layers.woodland.addChild(vegetationLayer(cardGroups(ctx, shown)));
  yield;
  registerVegetationSites(ctx.layers.woodland, trees);
  registerClearingSites(
    ctx.layers.woodland,
    trees.map((site) => ({
      ...site,
      box: ctx.vegetation.prototype(site.kind, site.pose).bounds,
    })),
  );
  publishWoodland(ctx, sites, started);
}
function handShadowTrees(
  ctx: WorldContext,
  trees: VegetationSite[],
  sites: VegetationSite[],
) {
  const split = splitShadowTrees(trees),
    { woodland } = split,
    single = plantModelTrees(ctx, split.single);
  addTreeCards(
    [...cardGroups(ctx, single).values()].flatMap(({ prototypes, sites }) =>
      prototypes.map((prototype, level) => ({
        source: prototype.texture.source,
        bounds: prototype.bounds,
        sites: siteBuffer(sites),
        level,
      })),
    ),
  );
  addCanopy(canopySites(sites));
  ctx.element.dataset.shadowTreeCount = String(single.length);
  return woodland;
}
function settlementTrees(ctx: WorldContext): VegetationSite[] {
  return (scenePlan(ctx.network)?.settlement?.trees ?? []).map((t) => ({
    ...t,
    bounds: vegetationFootprint(t.kind, t.x, t.y, t.scale),
  }));
}
function cardGroups(ctx: WorldContext, sites: VegetationSite[]) {
  const groups = new Map<string, CardGroup>();
  for (const { prototype, sites: members } of groupSites(ctx, sites).values()) {
    const [kind, pose] = prototype.key.split(':');
    groups.set(prototype.key, {
      prototypes: BAKE_ELEVATIONS.map((_, level) =>
        ctx.vegetation.prototype(kind as VegetationKind, Number(pose), level),
      ),
      sites: members,
    });
  }
  return groups;
}
function groupSites(ctx: WorldContext, sites: VegetationSite[]) {
  const groups = new Map<
    string,
    {
      prototype: ReturnType<WorldContext['vegetation']['prototype']>;
      sites: VegetationSite[];
    }
  >();
  for (const site of sites) {
    const prototype = ctx.vegetation.prototype(site.kind, site.pose);
    const group = groups.get(prototype.key) ?? { prototype, sites: [] };
    group.sites.push(site);
    groups.set(prototype.key, group);
  }
  return groups;
}
function publishWoodland(
  ctx: WorldContext,
  sites: VegetationSite[],
  started: number,
) {
  const forestCount = sites.filter((s) => s.kind === 'forest').length;
  const shrubs = sites.filter((s) =>
    ['hazel', 'bramble', 'sapling'].includes(s.kind),
  ).length;
  const data = ctx.element.dataset;
  data.vegetationInstanceCount = String(sites.length);
  data.forestModelCount = String(forestCount);
  data.treeModelCount = String(
    forestCount * FOREST_TREE_COUNT + sites.length - forestCount - shrubs,
  );
  data.shrubModelCount = String(forestCount * FOREST_UNDERSTORY_COUNT + shrubs);
  data.woodlandFloorCount = String(woodlandFloorSites(sites).length);
  data.vegetationPrototypeCount = String(ctx.vegetation.size);
  data.vegetationTextureBytes = String(ctx.vegetation.bytes);
  data.vegetationBuildMs = (performance.now() - started).toFixed(1);
  data.legacyTreeSpriteCount = '0';
  data.woodlandFloorMaterial = terrainTextures().forest
    ? 'textured'
    : 'fallback';
}

function* bakeCards(ctx: WorldContext, trees: VegetationSite[]) {
  const seen = new Set<string>();
  for (const { kind, pose } of trees) {
    const key = kind + ':' + pose;
    if (seen.has(key)) continue;
    seen.add(key);
    for (let level = 0; level < BAKE_ELEVATIONS.length; level++) {
      ctx.vegetation.prototype(kind, pose, level);
      yield;
    }
  }
}
