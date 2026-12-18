import { grassPlots, drawPastures } from './westhafen-pastures';
import { createGpuStaticTemplate } from './gpu/gpu-static-template';
import { placeAssembly, point, type Part } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { withDetail } from './modular/shape-detail';
import { fruitTree } from './westhafen-allotments';
import { workerFence } from './worker-garden-fence';
import { workerBarrel } from './worker-garden-furnishings';
import { pumpPart } from './village-furniture';
import { house } from './westhafen-neighbourhood';
import { townMaterials } from './world-view-town-houses';
import { understoryTexture } from './tree-study-understory';
import { treeFoliageTexture } from './tree-study-foliage';
import type { WorldContext } from './world-view-types';
import type { TerrainLayout } from './terrain/terrain-weights';

const farms = [
  [-31, 286],
  [343, 285.5],
  [593, 240],
];
export function farmPlots(): TerrainLayout['areas'] {
  const plots: TerrainLayout['areas'] = farms.flatMap(([x, y]) => [
    {
      kind: 'meadow' as const,
      outline: [
        [-16, 2],
        [16, 2],
        [16, 28],
        [-16, 28],
      ].map(([u, v]) => ({ x: x + u, y: y + v })),
    },
    {
      kind: 'track' as const,
      strength: 0.87,
      outline: [
        [-2, 0],
        [2, 0],
        [3, 6],
        [8, 8],
        [7, 15],
        [-7, 16],
        [-6, 7],
        [-2, 5],
      ].map(([u, v]) => ({ x: x + u, y: y + v })),
    },
  ]);
  return [...plots, ...grassPlots()];
}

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

export function drawFarms(ctx: WorldContext) {
  drawPastures(ctx);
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
