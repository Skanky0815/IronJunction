import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { surface, tube } from './platform-primitives';

type Shape = Part['shapes'][number];
export const ROOF_TILES = [0x9a4a33, 0xa5553c];
export const ROOF_SLATE = [0x4f5a63, 0x56616a];

const lerp = (a: Vec3, b: Vec3, t: number) =>
  point(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t);

export function tiledSlope(
  eave: Vec3[],
  ridge: Vec3[],
  rows = 14,
  palette = ROOF_TILES,
): Shape[] {
  const material = palette === ROOF_SLATE ? 'stationSlate' : 'hutRoof';
  return Array.from({ length: rows }, (_, i) => {
    const t0 = i / rows,
      t1 = (i + 1) / rows;
    return surface(
      [
        lerp(eave[0], ridge[0], t0),
        lerp(eave[1], ridge[1], t0),
        lerp(eave[1], ridge[1], t1),
        lerp(eave[0], ridge[0], t1),
      ],
      palette[i % 2],
      material,
    );
  });
}

export const ridgeTile = (a: Vec3, b: Vec3) =>
  tube(a, b, 0.14, 0x7e3d2b, 'hutRoof');
