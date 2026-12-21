import { createGpuStaticTemplate } from './gpu/gpu-static-template';
import { placeAssembly, point, type Part } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { withDetail } from './modular/shape-detail';
import { fruitTree } from './westhafen-allotments';
import { workerFence } from './worker-garden-fence';
import { workerBarrel } from './worker-garden-furnishings';
import { pumpPart } from './village-furniture';
import { house } from './settlement-house';
import { townMaterials } from './world-view-town-houses';
import { understoryTexture } from './tree-study-understory';
import { treeFoliageTexture } from './tree-study-foliage';
import type { WorldContext } from './world-view-types';

function orchard(i: number): Part[] {
  const parts: Part[] = [
    { id: 'farm', origin: point(0, 0, 0.023), shapes: [] },
    workerFence('back', 'farm', -14, 26, 28),
    workerFence('west', 'farm', -14, 4, 22, Math.PI / 2),
    workerFence('east', 'farm', 14, 4, 22, Math.PI / 2),
    workerFence('left', 'farm', -14, 4, 11),
    workerFence('right', 'farm', 3, 4, 11),
    { ...pumpPart('farm'), origin: point(2.6, 6) },
    { ...workerBarrel('cask', 'farm'), origin: point(-3.7, 14.4) },
  ];
  for (let j = 0; j < 10; j++) {
    const x = ((j % 5) - 2) * 5.35 + 0.6 * Math.cos(j + i);
    const y = (j < 5 ? 19.5 : 23.9) + 0.4 * Math.sin(j + i);
    if (j !== i + 1) parts.push(fruitTree('farm', x, y, j + 10 * i));
  }
  return parts;
}

export function drawFarms(ctx: WorldContext, farms: number[][]) {
  farms.forEach(([x, y], i) => {
    const s = i === 1 ? -1 : 1;
    house(ctx, 'barn', { x: x + 9 * s, y: y + 11 }, (s * Math.PI) / 2, 0.024);
    house(
      ctx,
      i === 2 ? 'house' : 'cottage',
      { x: x - 8.5 * s, y: y + 10 },
      (-s * Math.PI) / 2,
      0.024,
    );
    const placed = placeAssembly({ id: 'farmstead', parts: orchard(i) }, {});
    const model = createGpuStaticTemplate(
      withDetail('building', () => assemblyFaces(placed)),
      {
        ...townMaterials(ctx),
        foliage: understoryTexture('hazel') ?? treeFoliageTexture('beech'),
      },
    )();
    model.place(x, y, 0);
    model.root.position.set(x, y);
    ctx.layers.scenery.addChild(model.root);
  });
}
