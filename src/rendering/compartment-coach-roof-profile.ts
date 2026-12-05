import { point } from './modular/assembly';
import { surface } from './platform-primitives';
export const barrelRoofHeight = (
  y: number,
  half: number,
  z: number,
  rise: number,
) => z + rise * (1 - (y / half) ** 2);
export function roofEndCap(
  x: number,
  thickness: number,
  half: number,
  z: number,
  roofHalf: number,
  rise: number,
  color: number,
) {
  const top = Array.from({ length: 13 }, (_, i) => {
    const y = -half + (i * half) / 6;
    return point(x, y, barrelRoofHeight(y, roofHalf, z, rise));
  });
  const polygon = [point(x, -half, z), point(x, half, z), ...top.toReversed()];
  const back = polygon.map((p) => point(x + thickness, p.y, p.z));
  return [
    surface(polygon, color, 'coachPaint'),
    surface(back.toReversed(), color, 'coachPaint'),
    ...capEdges(top, thickness, color),
  ];
}

function capEdges(
  top: ReturnType<typeof point>[],
  thickness: number,
  color: number,
) {
  return top
    .slice(1)
    .map((p, i) =>
      surface(
        [
          top[i],
          p,
          point(p.x + thickness, p.y, p.z),
          point(p.x + thickness, top[i].y, top[i].z),
        ],
        color,
        'coachPaint',
      ),
    );
}
