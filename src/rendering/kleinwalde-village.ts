import type { Farmland } from '../levels/scenery';
import type { WorldContext } from './world-view-types';
import { point } from './modular/assembly';
import { surface } from './platform-primitives';
import { assemblyFaces } from './modular/mesh';
import { createGpuModel } from './gpu/gpu-model';
import {
  terrainTextures,
  TERRAIN_TILE_METERS,
} from './terrain/terrain-materials';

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

function fields(data: Farmland) {
  return data.fields.map((coords, i) => {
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

function farmland(data: Farmland) {
  return [
    ...fields(data),
    ...[...data.roads, ...data.drives].map(([coords, z]) =>
      patch(coords, 'trackSand', z),
    ),
  ];
}

export function drawVillage(ctx: WorldContext, data: Farmland) {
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
        shapes: farmland(data),
      },
    ]),
  );
  ground.place(0, 0, 0);
  ctx.layers.world.addChild(ground.root);
}
