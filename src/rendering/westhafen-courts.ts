import { createGpuStaticTemplate } from './gpu/gpu-static-template';
import { placeAssembly, point, type Part } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { withDetail } from './modular/shape-detail';
import { benchPart } from './platform-furniture';
import { box } from './platform-primitives';
import { pumpPart } from './village-furniture';
import { workerFence } from './worker-garden-fence';
import {
  workerShed,
  workerLaundry,
  workerBarrel,
} from './worker-garden-furnishings';
import { workerVegetableBed } from './worker-garden-plants';
import { townRow } from './westhafen-square';
import { drawTownHouses, townMaterials } from './world-view-town-houses';
import type { WorldContext } from './world-view-types';
import { createTreeModel } from './trees/tree-templates';

const fronts = [
  ...[-254, -184, -86, -16, 116, 186, 255, 339, 411].map((x) => ({
    x,
    y: 240,
    back: false,
  })),
  ...[163, 274, 404].map((x) => ({ x, y: 153, back: false })),
  ...[36, 292, 449].map((x) => ({ x, y: 250, back: true })),
];

function enclosure(): Part[] {
  return [
    {
      id: 'court',
      origin: point(0, 0, 0.033),
      shapes: [
        box(-30, 11.9, 0, 60, 2.1, 0.008, 0xb7aa90, 'platformStone'),
        box(-29.9, -5, 0, 59.8, 3, 0.006, 0xb29c78, 'platformGravel'),
        ...[-1, 1].map((s) =>
          box(30 * s - 1.6, -5, 0, 3.2, 17, 0.007, 0xb29c78, 'platformGravel'),
        ),
        ...[-21, -7, 7, 21].map((x) =>
          box(x - 0.7, -13, 0, 1.4, 14, 0.009, 0xc3ac88, 'platformGravel'),
        ),
      ],
    },
    workerFence('rear', 'court', -28, -14, 56),
    ...[-28, -14, 0, 14, 28].map((x) =>
      workerFence('divide' + x, 'court', x, -14, 9, Math.PI / 2),
    ),
  ];
}

function furnish(i: number, variant: number): Part[] {
  const id = 'yard' + i;
  const side = (i + variant) % 2 ? 1 : -1;
  const shed = workerShed(id + ':shed', id);
  shed[0] = { ...shed[0], origin: point(4.3 * side, -7.3) };
  return [
    { id, parent: 'court', origin: point(-21 + i * 14, -5), shapes: [] },
    ...shed,
    { ...workerBarrel(id + ':cask', id), origin: point(side * 2.52, -7) },
    {
      ...benchPart(),
      id: id + ':bench',
      parent: id,
      origin: point(-side * 3, -0.75),
      yaw: Math.PI,
    },
    ...(side === 1
      ? [{ ...workerLaundry(id + ':linen', id), origin: point(3.55, -3.15) }]
      : [
          workerVegetableBed(id + ':veg', id, -4.6, -3, false),
          workerVegetableBed(id + ':greens', id, -2.5, -3, true),
        ]),
  ];
}

function courtyard(ctx: WorldContext, variant: number) {
  const parts = [
    ...enclosure(),
    ...[0, 1, 2, 3].flatMap((i) => furnish(i, variant)),
    { ...pumpPart('court'), origin: point(variant ? 14 : -14, -1.45) },
  ];
  const placed = placeAssembly({ id: 'harbour-court', parts }, {});
  return createGpuStaticTemplate(
    withDetail('building', () => assemblyFaces(placed)),
    townMaterials(ctx),
  );
}

function gardenLane(ctx: WorldContext) {
  const sides = [-284, -154, -116, 14, 86, 285, 309, 441];
  const shapes = [
    box(-292, 208, 0.027, 769, 2.1, 0.009, 0xb7a58a, 'platformGravel'),
    ...sides.map((x) =>
      box(x - 1, 210.1, 0.027, 2, 13, 0.009, 0xb7a58a, 'platformGravel'),
    ),
  ];
  const parts = [{ id: 'lane', origin: point(), shapes }];
  const model = createGpuStaticTemplate(
    assemblyFaces(placeAssembly({ id: 'lane', parts }, {})),
    townMaterials(ctx),
  )();
  model.place(0, 0, 0);
  ctx.layers.scenery.addChild(model.root);
  for (let i = 0; i < 50; i++) {
    const x = -279 + i * 15 + 2 * Math.sin(i);
    if ([-124, 76, 293, ...sides].some((v) => Math.abs(v - x) < 5)) continue;
    ctx.layers.scenery.addChild(
      createTreeModel({
        x,
        y: i % 3 ? 212 : 205,
        species: i % 3 ? 'maple' : 'beech',
        scale: i % 3 ? 0.48 : 0.72,
        yaw: i * 2.39,
      }),
    );
  }
}

export function portCourts(ctx: WorldContext) {
  gardenLane(ctx);
  const sites = fronts.flatMap(({ x, y, back }, i) =>
    townRow(x, y, (i + 4) % 12, back),
  );
  drawTownHouses(ctx, sites, 0.039);
  const templates = [courtyard(ctx, 0), courtyard(ctx, 1)];
  fronts.forEach(({ x, y, back }, i) => {
    const dir = back ? -1 : 1;
    const cy = y - dir * 12;
    const model = templates[i % 2]();
    model.place(x, cy, back ? Math.PI : 0);
    model.root.position.set(x, cy);
    ctx.layers.scenery.addChild(model.root);
    for (let j = 0; j < 4; j++) {
      const offset = (i + j) % 2 ? 1 : -1;
      ctx.layers.scenery.addChild(
        createTreeModel({
          x: x + dir * (-21 + j * 14 - offset * 3.7),
          y: cy - dir * (10 + Math.sin(j + i)),
          species: j % 2 ? 'maple' : 'birch',
          scale: 0.4 + ((i + j) % 3) * 0.1,
          yaw: i + j * 2.4,
        }),
      );
    }
  });
}
