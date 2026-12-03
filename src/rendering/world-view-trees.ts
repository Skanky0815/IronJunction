import { cameraBounds } from './camera-bounds';
import { vegetationExclusions } from './vegetation-exclusions';
import { planVegetation, vegetationArea } from './vegetation-layout';
import type { VegetationSite } from './vegetation-layout';
import type { WorldContext } from './world-view-types';
import {
  FOREST_TREE_COUNT,
  FOREST_UNDERSTORY_COUNT,
} from './tree-study-forest';
import { addWoodlandGround } from './woodland-floor-layer';
import { forestFloorReady } from './woodland-floor';

export function plantWoodland(ctx: WorldContext) {
  const started = performance.now(),
    bounds = cameraBounds(ctx.network);
  const area = vegetationArea(bounds);
  const sites = planVegetation(
    ctx.props.current.state.seed,
    area,
    vegetationExclusions(ctx.network),
  );
  addWoodlandGround(ctx.layers.woodlandFloor, sites);
  for (const site of sites) addVegetation(ctx, site);
  ctx.layers.woodland.sortChildren();
  publishWoodland(ctx, sites, started);
}
function addVegetation(ctx: WorldContext, site: VegetationSite) {
  const sprite = ctx.vegetation.create(site.kind, site.pose);
  sprite.position.set(site.x, site.y);
  sprite.scale.set(site.scale);
  sprite.zIndex = site.y + (site.kind === 'forest' ? 9 * site.scale : 0);
  sprite.label = `vegetation:${site.kind}`;
  ctx.layers.woodland.addChild(sprite);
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
  data.woodlandFloorCount = String(
    sites.filter((s) => s.kind === 'forest' || s.woodland).length,
  );
  data.vegetationPrototypeCount = String(ctx.vegetation.size);
  data.vegetationTextureBytes = String(ctx.vegetation.bytes);
  data.vegetationBuildMs = (performance.now() - started).toFixed(1);
  data.legacyTreeSpriteCount = '0';
  data.woodlandFloorMaterial = forestFloorReady() ? 'textured' : 'fallback';
}
