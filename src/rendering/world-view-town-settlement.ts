import type { Town, Settlement } from '../levels/scenery';
import { drawTownWorkerInfill } from './town-house-worker-infill';
import { townModelsEnabled } from './town-house-profile';
import { sceneryEnabled } from './scene-mode';
import { townSettlementSites } from './town-house-settlement';
import { townHouseSteps, townMaterials } from './world-view-town-houses';
import { createGpuModel } from './gpu/gpu-model';
import { assemblyFaces } from './modular/mesh';
import { placeAssembly } from './modular/assembly';
import { townSidewalkParts } from './town-house-sidewalks';
import type { WorldContext } from './world-view-types';

export function* drawSettlementTownHouses(
  ctx: WorldContext,
  plan: Settlement,
  data: Town,
) {
  if (!sceneryEnabled() || !townModelsEnabled()) return;
  if (data.infill) drawTownWorkerInfill(ctx, data.infill);
  const stats = yield* townHouseSteps(ctx, townSettlementSites(data));
  Object.assign(ctx.element.dataset, {
    townBuildings: String(stats.houses),
    townTemplates: String(stats.templates),
    townVertices: String(stats.vertices),
    townGeometryBytes: String(stats.bytes),
    townBuildMs: stats.ms.toFixed(1),
  });
  const parts = townSidewalkParts(plan, data);
  if (!parts.length) return;
  const paths = createGpuModel(townMaterials(ctx));
  paths.setFaces(assemblyFaces(placeAssembly({ id: 'town-paths', parts }, {})));
  ctx.layers.scenery.addChild(paths.root);
}
