import { LOCO_PAINT } from './loco-paint';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';

const BLACK = LOCO_PAINT.black;

export function lampShapes(x: number, z: number, sides = [-1, 1]) {
  return sides.flatMap((s) => lamp(x, s * 0.95, z + 0.37, roundHandle));
}

export function squareHandleLamp(
  x: number,
  y: number,
  z: number,
  stand = 0.22,
) {
  return lamp(x, y, z, squareHandle, stand);
}

function lamp(
  x: number,
  y: number,
  z: number,
  handle: typeof roundHandle,
  stand = 0.22,
) {
  const out = x > 0 ? 1 : -1;
  return [
    box(x - 0.06, y - 0.06, z - 0.15 - stand, 0.12, 0.12, stand, BLACK),
    tube(point(x - 0.09, y, z), point(x + 0.09, y, z), 0.14, BLACK),
    tube(
      point(x + out * 0.1, y, z),
      point(x + out * 0.105, y, z),
      0.105,
      0xe7eadf,
    ),
    ...handle(x, y, z),
  ];
}

function squareHandle(x: number, y: number, z: number) {
  const low = z + 0.12,
    high = z + 0.24;
  return [
    tube(point(x, y - 0.07, low), point(x, y - 0.07, high), 0.012, BLACK),
    tube(point(x, y - 0.07, high), point(x, y + 0.07, high), 0.012, BLACK),
    tube(point(x, y + 0.07, high), point(x, y + 0.07, low), 0.012, BLACK),
  ];
}

function roundHandle(x: number, y: number, z: number) {
  const p = (a: number) =>
    point(x, y + 0.075 * Math.cos(a), z + 0.13 + 0.1 * Math.sin(a));
  return Array.from({ length: 8 }, (_, i) =>
    tube(p((i * Math.PI) / 8), p(((i + 1) * Math.PI) / 8), 0.012, BLACK),
  );
}
