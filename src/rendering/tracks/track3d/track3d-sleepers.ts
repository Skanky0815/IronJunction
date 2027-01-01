import { point } from '../../modular/assembly';
import type { Part, Surface, Vec3 } from '../../modular/assembly';
import { surface } from '../../platform-primitives';
import {
  BALLAST,
  RAIL_COLORS,
  SLEEPER_3D,
  railCentre,
} from './track3d-profile';

const WOOD = 0x736855;
const PLATE = { width: 0.17, length: 0.34, height: 0.016 };

function rect(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  z: number,
  color: number,
  wood = false,
): Surface {
  return {
    detail: wood ? 0 : 1,
    ...surface(
      [point(x0, y0, z), point(x1, y0, z), point(x1, y1, z), point(x0, y1, z)],
      color,
      wood ? 'platformWeatheredWood' : undefined,
    ),
  };
}

function wall(a: Vec3, b: Vec3, low: number, color: number): Surface {
  return {
    detail: 2,
    ...surface([a, b, point(b.x, b.y, low), point(a.x, a.y, low)], color),
  };
}

export function sleeperShapes(
  low: number,
  high: number,
  seats: number[],
): Surface[] {
  const w = SLEEPER_3D.width / 2,
    z = SLEEPER_3D.top,
    under = BALLAST.surface - 0.005,
    c = (x: number, y: number) => point(x, y, z);
  return [
    rect(-w, low, w, high, z, WOOD, true),
    wall(c(-w, low), c(w, low), under, 0x5f5646),
    wall(c(w, high), c(-w, high), under, 0x5f5646),
    wall(c(w, low), c(w, high), under, 0x665c4b),
    wall(c(-w, high), c(-w, low), under, 0x544c3f),
    ...seats.map((y) =>
      rect(
        -PLATE.width / 2,
        y - PLATE.length / 2,
        PLATE.width / 2,
        y + PLATE.length / 2,
        z + PLATE.height,
        RAIL_COLORS.plate,
      ),
    ),
  ];
}

export function compactSleeper(
  id: string,
  origin: Vec3,
  yaw: number,
  low = -SLEEPER_3D.length / 2,
  high = SLEEPER_3D.length / 2,
  seats = [railCentre(-1), railCentre(1)],
): Part {
  return { id, origin, yaw, shapes: sleeperShapes(low, high, seats) };
}
