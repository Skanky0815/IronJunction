import { OMK } from './omk-geometry';
import { point } from './modular/assembly';
import type { MaterialKind, Part } from './modular/assembly';
import { surface } from './platform-primitives';

export const loadHeight = (x: number, y: number) =>
  OMK.wallTop -
  0.24 +
  0.46 * Math.max(0, 1 - (x / 3.3) ** 2) * Math.max(0, 1 - (y / 1.12) ** 2);
export function cargoBed(color: number, load: string): Part['shapes'] {
  const material: MaterialKind | undefined =
    load === 'coal' ? 'coal' : load === 'gravel' ? 'quarryBallast' : undefined;
  const p = (ix: number, iy: number) => {
    const x = -3.23 + (ix * 6.46) / 18,
      y = -1.12 + (iy * 2.24) / 8;
    return point(x, y, loadHeight(x, y));
  };
  const top = Array.from({ length: 18 }, (_, ix) =>
    Array.from({ length: 8 }, (_, iy) =>
      surface(
        [p(ix, iy), p(ix + 1, iy), p(ix + 1, iy + 1), p(ix, iy + 1)],
        color,
        material,
      ),
    ),
  ).flat();
  return [...top, ...bedEdges(p, color)];
}
function bedEdges(
  p: (x: number, y: number) => ReturnType<typeof point>,
  color: number,
) {
  const pairs = [
    ...Array.from({ length: 18 }, (_, i) => [
      [p(i, 0), p(i + 1, 0)],
      [p(i, 8), p(i + 1, 8)],
    ]).flat(),
    ...Array.from({ length: 8 }, (_, i) => [
      [p(0, i), p(0, i + 1)],
      [p(18, i), p(18, i + 1)],
    ]).flat(),
  ];
  return pairs.map(([a, b]) =>
    surface([a, b, point(b.x, b.y, 1.67), point(a.x, a.y, 1.67)], color),
  );
}
