import { addHouse } from './world-view-worker-houses';
import type { WorkerHouseVariant } from './worker-house-layout';
import type { WorldContext } from './world-view-types';
import { point } from './modular/assembly';
import { surface } from './platform-primitives';
import { assemblyFaces } from './modular/mesh';
import { createGpuModel } from './gpu/gpu-model';
import {
  terrainTextures,
  TERRAIN_TILE_METERS,
} from './terrain/terrain-materials';

type Site = [WorkerHouseVariant, number, number, number];
const sites: Site[] = [
  ['farm', 137, -35, -0.05],
  ['shed', 153, -35, 0.2],
  ['pump', 147, -31, 0],
  ['croft', 202, -34, 0.04],
  ['garden', 203, -38, Math.PI],
  ['single-rear', 221, -33, -0.1],
  ['bakery', 246, -34, 0],
  ['milk', 258, -29, 0],
  ['croft', 281, -35, -0.06],
  ['shed', 292, -38, 0.28],
  ['double-rear', 308, -34, 0.04],
  ['farm', 353, -37, 0.07],
  ['shed', 340, -37, -0.1],
  ['pump', 342, -32, 0],
];

function patch(
  coords: number[],
  material: 'field' | 'trackSand',
  height: number,
) {
  const vertices = Array.from({ length: 4 }, (_, i) =>
    point(coords[i * 2], coords[i * 2 + 1], height),
  );
  const field = material === 'field';
  const face = surface(vertices, field ? 0x866342 : 0xbb9e77, material);
  face.uv = vertices.map(({ x, y }) => [
    x / TERRAIN_TILE_METERS,
    y / TERRAIN_TILE_METERS,
  ]);
  return face;
}

function fields() {
  return [
    [-105, -118, 14, -112, 22, -42, -86, -83],
    [25, -112, 153, -105, 147, -49, 39, -37],
    [162, -122, 228, -135, 235, -58, 155, -50],
    [237, -135, 315, -118, 311, -62, 244, -57],
    [319, -109, 457, -98, 448, -35, 319, -52],
    [452, -29, 549, -46, 554, 43, 451, 33],
    [-92, 53, 43, 29, 53, 126, -78, 134],
    [49, 27, 145, 20, 155, 117, 60, 125],
    [154, 22, 225, 36, 215, 119, 164, 115],
    [233, 37, 298, 45, 285, 138, 223, 119],
    [309, 46, 417, 38, 434, 118, 296, 138],
    [426, 38, 531, 52, 509, 144, 444, 120],
  ].map((coords, i) => {
    const face = patch(coords, 'field', 0);
    const angle =
      Math.atan2(coords[3] - coords[1], coords[2] - coords[0]) +
      (i % 3 === 0 ? Math.PI / 2 : 0);
    const c = Math.cos(angle) / TERRAIN_TILE_METERS,
      s = Math.sin(angle) / TERRAIN_TILE_METERS;
    face.uv = face.points.map(({ x, y }) => [x * c + y * s, y * c - x * s]);
    return face;
  });
}

function farmland() {
  return [
    ...fields(),
    patch([30, -27, 388, -27, 388, -23, 30, -23], 'trackSand', 0.015),
    patch([388, -27, 445, -19, 445, -15, 388, -23], 'trackSand', 0.015),
    patch([410, -23, 414, -22, 414, 23, 410, 22], 'trackSand', 0.013),
    patch([313, 27, 410, 22, 414, 26, 313, 31], 'trackSand', 0.012),
    patch([285, 23, 352, 25, 352, 29, 285, 32], 'trackSand', 0.011),
    patch([-17, -57, 30, -27, 30, -23, -17, -53], 'trackSand', 0.015),
    patch([264, -23, 275, -23, 275, -21, 264, -21], 'trackSand', 0.01),
    patch([261, -21, 279, -21, 279, -5, 261, -5], 'trackSand', 0.005),
    ...sites
      .filter(([v]) =>
        ['farm', 'croft', 'bakery', 'double-rear', 'single-rear'].includes(v),
      )
      .map(([v, x, y]) => {
        const w = v === 'farm' ? 14 : 6;
        return patch(
          [x - w, y - 5, x + w, y - 5, x + w + 1, -27, x - w - 1, -27],
          'trackSand',
          0.01,
        );
      }),
  ];
}

export function drawVillage(ctx: WorldContext) {
  const textures = terrainTextures();
  const ground = createGpuModel({
    field: textures.field,
    trackSand: textures.track,
  });
  ground.setFaces(
    assemblyFaces([
      {
        id: 'fields',
        origin: point(),
        position: point(),
        angle: 0,
        shapes: farmland(),
      },
    ]),
  );
  ground.place(0, 0, 0);
  ctx.layers.world.addChild(ground.root);
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  for (const [variant, x, y, angle] of sites) {
    addHouse(
      ctx,
      materials,
      { variant, x, y, angle },
      { id: 'yard', origin: point(), position: point(), angle: 0, shapes: [] },
    );
  }
}
