import type { MaterialKind } from './modular/assembly';
import { box } from './platform-primitives';

export function buildingStoneSteps(width = 1, height = 0.3, run = 0.65) {
  return [
    box(-width / 2, 0, 0, width, run, height / 2, 0xb7ac94, 'platformStone'),
    box(
      -width / 2,
      0,
      height / 2,
      width,
      run / 2,
      height / 2,
      0xb7ac94,
      'platformStone',
    ),
  ];
}

export function buildingWallRing(
  width: number,
  depth: number,
  z: number,
  height: number,
  color: number,
  material: MaterialKind,
  thickness = 0.27,
) {
  const x = width / 2,
    y = depth / 2,
    t = thickness;
  return [
    box(-x, -y, z, width, t, height, color, material),
    box(-x, y - t, z, width, t, height, color, material),
    box(-x, -y + t, z, t, depth - 2 * t, height, color, material),
    box(x - t, -y + t, z, t, depth - 2 * t, height, color, material),
  ];
}
