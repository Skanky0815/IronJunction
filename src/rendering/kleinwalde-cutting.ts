import type { TrackGeometry } from '../shared/types';
import { sample } from '../simulation/geometry';
import { createGpuModel } from './gpu/gpu-model';
import type { Vec3 } from './modular/assembly';
import { point } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { surface } from './platform-primitives';
import {
  terrainTextures,
  TERRAIN_TILE_METERS,
} from './terrain/terrain-materials';
import type { WorldContext } from './world-view-types';

function crossSection(g: TrackGeometry, d: number, side: number) {
  const p = sample(g, d);
  return (r: number, z: number) =>
    point(
      p.x - side * r * Math.sin(p.angle),
      p.y + side * r * Math.cos(p.angle),
      z,
    );
}

export function profile(g: TrackGeometry, d: number, side: number) {
  const t = Math.max(0, Math.min(1, (d - 280) / 480));
  const envelope = Math.sin(Math.PI * t) ** 2;
  const h =
    envelope *
    (6.2 - side + 1.6 * Math.sin(d / 34 + side) + 0.7 * Math.cos(d / 13));
  const toe = 4.2 + 0.35 * Math.sin(d / 18 + side);
  const ridge =
    toe +
    3 +
    1.45 * h +
    (1 - envelope) * (2 + 1.4 * Math.sin(d / 7 + side) + 0.6 * Math.cos(d / 3));
  const exposed = Math.max(0, Math.sin(d / 21 + side) + 0.4 * Math.cos(d / 7));
  const scar = Math.min(0.65, 0.5 * exposed) * envelope;
  const at = crossSection(g, d, side);
  const foot = ridge + 15 + 4 * h;
  const edge = Math.max(foot + 1, forestWidth(d, side));
  return [
    at(toe, -0.05),
    at(toe + 0.75, h * 0.09),
    at(toe + 0.78 + 1.25 * h * scar, h * (0.1 + scar)),
    at(ridge - 1.6, h * 0.93),
    at(ridge + 1, h),
    at(ridge + 6 + 2 * Math.cos(d / 31), h * 0.87),
    at(foot, 0),
    at(edge, 0),
    at(edge + 2.5, 0),
    at(edge + 6, 0),
  ];
}

export function forestWidth(d: number, side: number) {
  return (
    51 +
    12 * Math.sin(d / 38 + side) +
    6 * Math.cos(d / 11) +
    2 * Math.sin(d / 3 + side)
  );
}

function ground(points: Vec3[], soil = false) {
  const face = soil
    ? surface(points, 0x806848, 'mud')
    : surface(points, 0x82945c, 'meadow');
  face.uv = points.map((p) => [
    p.x / TERRAIN_TILE_METERS,
    p.y / TERRAIN_TILE_METERS,
  ]);
  return face;
}

function cover(points: Vec3[], d: number, j: number) {
  const face = ground(points, j === 1 && d > 312 && d < 724);
  if (j < 3) return face;
  const gap = Math.abs(d - 242) + Math.max(0, j - 4) * 9;
  const clearing = Math.min(1, Math.max(0, (gap - 12) / 23));
  const strength = Math.min(1, d / 22, (880 - d) / 50, clearing);
  if (strength <= 0) return face;
  face.material = 'forest';
  face.color = 0x5c4630;
  face.alpha =
    strength *
    (j === 8 ? 0.2 : j === 7 ? 0.48 : j === 3 ? 0.52 : j === 6 ? 0.86 : 1);
  return face;
}

function bank(g: TrackGeometry, side: number, length: number) {
  const rows = Array.from(
    { length: Math.floor(Math.min(g.length, length) / 4) + 1 },
    (_, i) => profile(g, 4 * i, side),
  );
  return rows.slice(1).flatMap((b, i) => {
    const a = rows[i];
    return a.slice(1).map((_, j) => {
      const points = [a[j], b[j], b[j + 1], a[j + 1]];
      if (side < 0) points.reverse();
      return cover(points, 4 * i + 2, j);
    });
  });
}

export function drawCutting(ctx: WorldContext, track: string, length: number) {
  const { meadow, mud, forest } = terrainTextures();
  const model = createGpuModel({ meadow, mud, forest });
  const shapes = [-1, 1].flatMap((side) =>
    bank(ctx.network.edges[track].geometry, side, length),
  );
  shapes.push(
    ground([
      point(-1800, -1200, -0.025),
      point(1500, -1200, -0.025),
      point(1500, 1600, -0.025),
      point(-1800, 1600, -0.025),
    ]),
  );
  model.setFaces(
    assemblyFaces([
      { id: 'cutting', origin: point(), position: point(), angle: 0, shapes },
    ]),
  );
  model.place(0, 0, 0);
  ctx.layers.world.addChild(model.root);
}
