import type { WorldContext } from './world-view-types';
import { createGpuModel } from './gpu/gpu-model';
import { assemblyFaces } from './modular/mesh';
import type { PlacedPart } from './modular/assembly';
import type { Camera } from './world-view-camera';
import { point } from './modular/assembly';
import { placedWorkerHouseParts } from './worker-house-model';
import { WORKER_HOUSE_SITES } from './worker-house-sites';
import { SETTLEMENT_HOUSES } from './settlement-layout';
import type { SettlementHouse } from './settlement-layout';
import type { WorkerHouseVariant } from './worker-house-layout';
import { box } from './platform-primitives';

type HouseMaterials = WorldContext['artwork']['coal'];

function addHouse(
  ctx: WorldContext,
  materials: HouseMaterials,
  site: { variant: WorkerHouseVariant; x: number; y: number; angle: number },
  paths: PlacedPart,
) {
  const model = createGpuModel(materials);
  const parts = placedWorkerHouseParts(site.variant);
  parts.push(paths);
  model.setFaces(assemblyFaces(parts));
  model.place(site.x, site.y, site.angle);
  model.root.position.set(site.x, site.y);
  model.root.label = `scenery:worker-house:${site.variant}:gpu`;
  model.root.eventMode = 'none';
  ctx.layers.scenery.addChild(model.root);
}

export function drawWorldWorkerHouses(ctx: WorldContext) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  for (const site of WORKER_HOUSE_SITES)
    addHouse(ctx, materials, site, streetPaths(site));
  for (const site of SETTLEMENT_HOUSES)
    addHouse(ctx, materials, site, frontPaths(site));
  ctx.element.dataset.workerHouseBuildings = String(
    WORKER_HOUSE_SITES.length + SETTLEMENT_HOUSES.length,
  );
}

function frontPaths(site: SettlementHouse): PlacedPart {
  const length = site.yard + 0.4;
  return {
    id: 'house:front-paths',
    origin: point(),
    position: point(),
    angle: 0,
    shapes: site.doors.map((x) => ({
      ...box(
        x - 0.6,
        site.depth / 2,
        0.008,
        1.2,
        length,
        0.012,
        0xb4a581,
        'platformGravel',
      ),
      underlay: true,
    })),
  };
}

function streetPaths(site: (typeof WORKER_HOUSE_SITES)[number]): PlacedPart {
  return {
    id: 'house:street-paths',
    origin: point(),
    position: point(),
    angle: 0,
    shapes: site.paths.map((x) => ({
      ...box(
        x - 0.6,
        site.gate,
        0.008,
        1.2,
        225 - site.y - site.gate,
        0.012,
        0xb4a581,
        'platformGravel',
      ),
      underlay: true,
    })),
  };
}

export function focusWorkerHouses(camera: Camera) {
  if (new URLSearchParams(location.search).get('ansicht') === 'bahnarbeiter')
    camera.focus({ x: 568, y: 210 }, 8);
}
