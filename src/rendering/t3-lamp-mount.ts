import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T3 } from './t3-spec';

export function t3LampMount(p: Vec3, end: number) {
  if (end < 0) return rearWallMount(p);
  return [
    box(p.x - 0.11, p.y - 0.12, 1.365, 0.22, 0.24, 0.04, T3.black),
    box(
      p.x - 0.045,
      p.y - 0.055,
      1.39,
      0.09,
      0.11,
      p.z - 1.39 - 0.14,
      T3.black,
    ),
    tube(
      point(p.x - 0.08, p.y, 1.39),
      point(p.x, p.y, p.z - 0.18),
      0.018,
      T3.black,
    ),
    ...[-1, 1].map((side) =>
      tube(
        point(p.x + side * 0.08, p.y, 1.397),
        point(p.x + side * 0.08, p.y, 1.417),
        0.016,
        T3.steel,
      ),
    ),
  ];
}

function rearWallMount(p: Vec3) {
  return [
    box(p.x + 0.085, p.y - 0.065, p.z - 0.24, 0.045, 0.13, 0.37, T3.black),
    box(p.x - 0.095, p.y - 0.085, p.z - 0.27, 0.225, 0.17, 0.035, T3.black),
    tube(
      point(p.x + 0.105, p.y, p.z - 0.06),
      point(p.x - 0.055, p.y, p.z - 0.25),
      0.018,
      T3.black,
    ),
    ...[-0.17, 0.06].map((dz) =>
      tube(
        point(p.x + 0.077, p.y, p.z + dz),
        point(p.x + 0.086, p.y, p.z + dz),
        0.014,
        T3.steel,
      ),
    ),
  ];
}
