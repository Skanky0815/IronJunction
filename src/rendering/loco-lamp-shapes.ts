import { LOCO_PAINT } from './loco-paint';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';

const BLACK = LOCO_PAINT.black;

export function lampShapes(x: number, z: number, sides = [-1, 1]) {
  const out = x > 0 ? 1 : -1;
  return sides.flatMap((s) => [
    box(x - 0.06, s * 0.95 - 0.06, z, 0.12, 0.12, 0.22, BLACK),
    tube(
      point(x - 0.09, s * 0.95, z + 0.37),
      point(x + 0.09, s * 0.95, z + 0.37),
      0.14,
      BLACK,
    ),
    tube(
      point(x + out * 0.1, s * 0.95, z + 0.37),
      point(x + out * 0.105, s * 0.95, z + 0.37),
      0.105,
      0xe7eadf,
    ),
    ...roundHandle(x, s * 0.95, z + 0.37),
  ]);
}

function roundHandle(x: number, y: number, z: number) {
  const p = (a: number) =>
    point(x, y + 0.075 * Math.cos(a), z + 0.13 + 0.1 * Math.sin(a));
  return Array.from({ length: 8 }, (_, i) =>
    tube(p((i * Math.PI) / 8), p(((i + 1) * Math.PI) / 8), 0.012, BLACK),
  );
}
