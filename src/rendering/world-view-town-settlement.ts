import { drawTownWorkerInfill } from './town-house-worker-infill';
import { townModelsEnabled } from './town-house-profile';
import { sceneryEnabled } from './scene-mode';
import { TOWN_SETTLEMENT_SITES } from './town-house-settlement';
import { drawTownHouses, townMaterials } from './world-view-town-houses';
import { createGpuModel } from './gpu/gpu-model';
import { assemblyFaces } from './modular/mesh';
import { placeAssembly } from './modular/assembly';
import { townSidewalkParts } from './town-house-sidewalks';
import type { WorldContext } from './world-view-types';

export function drawSettlementTownHouses(ctx: WorldContext) {
  if (!sceneryEnabled() || !townModelsEnabled()) return;
  drawTownWorkerInfill(ctx);
  const started = performance.now();
  const stats = drawTownHouses(ctx, TOWN_SETTLEMENT_SITES);
  Object.assign(ctx.element.dataset, {
    townBuildings: String(stats.houses),
    townTemplates: String(stats.templates),
    townVertices: String(stats.vertices),
    townGeometryBytes: String(stats.bytes),
    townBuildMs: (performance.now() - started).toFixed(1),
  });
  const paths = createGpuModel(townMaterials(ctx));
  paths.setFaces(
    assemblyFaces(
      placeAssembly({ id: 'town-paths', parts: townSidewalkParts() }, {}),
    ),
  );
  paths.root.eventMode = 'none';
  ctx.layers.scenery.addChild(paths.root);
}
