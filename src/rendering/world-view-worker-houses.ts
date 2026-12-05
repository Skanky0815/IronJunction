import type { WorldContext } from './world-view-types';
import { createGpuModel } from './gpu/gpu-model';
import { assemblyFaces } from './modular/mesh';
import type { PlacedPart } from './modular/assembly';
import type { Camera } from './world-view-camera';
import { point } from './modular/assembly';
import { placedWorkerHouseParts } from './worker-house-model';
import { WORKER_HOUSE_SITES } from './worker-house-sites';
import { box } from './platform-primitives';

export function drawWorldWorkerHouses(ctx: WorldContext) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  for (const site of WORKER_HOUSE_SITES) {
    const model = createGpuModel(materials);
    const parts = placedWorkerHouseParts(site.variant);
    parts.push(streetPaths(site));
    model.setFaces(assemblyFaces(parts));
    model.place(site.x, site.y, site.angle);
    model.root.position.set(site.x, site.y);
    model.root.label = `scenery:worker-house:${site.variant}:gpu`;
    model.root.eventMode = 'none';
    ctx.layers.scenery.addChild(model.root);
  }
  ctx.element.dataset.workerHouseBuildings = String(WORKER_HOUSE_SITES.length);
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
