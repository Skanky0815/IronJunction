import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { surface, tube } from './platform-primitives';

type Shape = Part['shapes'][number];
export const SUNSHADE_REACH = 0.28;

export function cabSunshade(
  rim: Vec3[],
  color: number,
  reach = SUNSHADE_REACH,
): Shape[] {
  const low = Math.min(...rim.map((p) => p.z)),
    high = Math.max(...rim.map((p) => p.z)),
    lip = rim.map((p) =>
      point(
        p.x + 0.035 + reach * Math.max(0, (p.z - low) / (high - low)),
        p.y,
        p.z - 0.035,
      ),
    );
  return rim
    .slice(1)
    .flatMap((p, i) => [
      surface([rim[i], p, lip[i + 1], lip[i]], color),
      tube(lip[i], lip[i + 1], 0.014, color),
    ]);
}

export function ovalSunshade(
  x: number,
  y: number,
  z: number,
  color: number,
  [halfWidth, halfHeight] = [0.245, 0.375],
  reach = SUNSHADE_REACH,
) {
  return cabSunshade(
    Array.from({ length: 13 }, (_, i) => {
      const a = (i * Math.PI) / 12;
      return point(
        x,
        y + Math.cos(a) * halfWidth,
        z + Math.sin(a) * halfHeight,
      );
    }),
    color,
    reach,
  );
}
