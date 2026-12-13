import { withDetail } from './modular/shape-detail';
import { createGpuStaticTemplate } from './gpu/gpu-static-template';
import { assemblyFaces } from './modular/mesh';
import { placedWorkerHouseParts } from './worker-house-model';
import { box } from './platform-primitives';
import type { WorldContext } from './world-view-types';

export const TOWN_WORKER_INFILL = [237.4, 253.4].flatMap((y, row) =>
  Array.from({ length: 5 }, (_, i) => ({
    x: 682.5 + i * 21,
    y,
    angle: row ? 0 : Math.PI,
  })),
);

export function drawTownWorkerInfill(ctx: WorldContext) {
  const parts = placedWorkerHouseParts('estate-house');
  const create = createGpuStaticTemplate(
    withDetail('building', () => assemblyFaces(parts)),
    {
      ...ctx.artwork.coal,
      ...ctx.artwork.platform,
    },
  );
  for (const site of TOWN_WORKER_INFILL) {
    const model = create();
    model.place(site.x, site.y, site.angle);
    model.root.position.set(site.x, site.y);
    model.root.eventMode = 'none';
    model.root.label = 'scenery:worker-infill:gpu';
    ctx.layers.scenery.addChild(model.root);
  }
  ctx.element.dataset.townWorkerInfill = String(TOWN_WORKER_INFILL.length);
}

export function townWorkerSidewalks() {
  return [231, 257.8].flatMap((y) => [
    box(671, y, 0.02, 107, 1.7, 0.1, 0xa1a8a6, 'townPaving'),
    box(
      671,
      y === 231 ? y : y + 1.56,
      0.02,
      107,
      0.14,
      0.14,
      0x69716e,
      'townPaving',
    ),
  ]);
}
