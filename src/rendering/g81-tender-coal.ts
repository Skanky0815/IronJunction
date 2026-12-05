import { G81_COAL, g81CoalHeight } from '../shared/g81-geometry';
import { point } from './modular/assembly';
import { surface } from './platform-primitives';
export function g81CoalHeap() {
  const at = (i: number, j: number) =>
    point(
      G81_COAL.rear + (i * G81_COAL.length) / 12,
      -G81_COAL.width / 2 + (j * G81_COAL.width) / 8,
      g81CoalHeight(i / 12, j / 8),
    );
  return Array.from({ length: 12 }, (_, i) =>
    Array.from({ length: 8 }, (_, j) => {
      const a = at(i, j),
        b = at(i + 1, j),
        c = at(i + 1, j + 1),
        d = at(i, j + 1);
      return [
        surface([a, b, c], 0x30352b, 'coal'),
        surface([a, c, d], 0x30352b, 'coal'),
      ];
    }).flat(),
  ).flat();
}
