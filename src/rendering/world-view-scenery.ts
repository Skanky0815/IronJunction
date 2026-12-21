import { drawPastures } from './pasture-models';
import type { Decoration, LandscapeItem } from '../levels/scenery';
import type { WorldContext } from './world-view-types';
import { scenePlan } from './scene-mode';
import { drawStructure, drawApron } from './scenery-models';
import { drawVillage } from './kleinwalde-village';
import { drawCutting } from './kleinwalde-cutting';
import { drawWoods } from './kleinwalde-woods';
import { addHouse, NO_PATHS } from './world-view-worker-houses';
import { house } from './settlement-house';
import { plant } from './westhafen-landscape';
import { meadow } from './westhafen-meadow';
import { plantShrubs } from './westhafen-green';
import { drawAllotments } from './westhafen-allotments';
import { lineScenery } from './trackside-scenery';
import { townSettlementSites } from './town-house-settlement';
import { addLightPools } from './world-view-light-pools';
import { drawFarms } from './farm-models';
import { portCourts, gardenLane } from './westhafen-courts';
import { plantWoods } from './woodland-placement';
import { addStreetLamps } from './world-view-lamps';
import { townMaterials, drawTownHouses } from './world-view-town-houses';
function landscape(ctx: WorldContext, d: LandscapeItem) {
  switch (d.kind) {
    case 'meadow': {
      const { bounds, height, spots, paths, areas, step, fade, lit } = d.area;
      return meadow(ctx, bounds, height, spots, paths, areas, step, fade, lit);
    }
    case 'grove':
      return d.trees.forEach((t) => plant(ctx, t.p, t.index, t.z, t.size));
    case 'shrubs':
      return plantShrubs(ctx, d.group);
    case 'allotments':
      return drawAllotments(ctx, plant, d.rows);
    case 'trackside':
      return lineScenery(ctx, d.belt);
    case 'townHouses':
      return drawTownHouses(ctx, townSettlementSites(d.housing), d.z);
    case 'lightPools':
      return addLightPools(ctx, d.points);
    case 'gardenLane':
      return gardenLane(ctx, d.lane);
  }
}
function place(ctx: WorldContext, d: Decoration) {
  switch (d.kind) {
    case 'courts':
      return portCourts(ctx, d.fronts, d.shops);
    case 'woodlots':
      return plantWoods(ctx, d.woods, d.paths);
    case 'pastures':
      return drawPastures(ctx, d.paddocks, d.stacks);
    case 'farms':
      return drawFarms(ctx, d.farms);
    case 'lamps':
      return addStreetLamps(ctx, townMaterials(ctx), d.points);
    case 'model':
      return drawStructure(ctx, d, d.p, d.angle, d.z);
    case 'paving':
      return drawApron(ctx, d.p, d.width, d.depth, d.z);
    case 'tree':
      return plant(ctx, d.p, d.index, d.z, d.size);
    case 'house':
      if (d.paths) return house(ctx, d.variant, d.p, d.angle, d.z);
      return addHouse(
        ctx,
        { ...ctx.artwork.coal, ...ctx.artwork.platform },
        { ...d.p, variant: d.variant, angle: d.angle, z: d.z },
        NO_PATHS,
      );
    default:
      return landscape(ctx, d);
  }
}

export function drawLevelScenery(ctx: WorldContext) {
  const plan = scenePlan(ctx.network);
  if (!plan) return;
  if (plan.waterfront) ctx.element.dataset.waterfrontBuilding = 'complete';
  const woods = plan.woods;
  const track = woods && ctx.network.edges[woods.track];
  if (woods && track) drawCutting(ctx, woods.track, woods.length);
  if (plan.farmland) drawVillage(ctx, plan.farmland);
  for (const d of plan.layout?.(ctx.network) ?? []) place(ctx, d);
  if (woods && track) drawWoods(ctx, woods);
}
