import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

export function wagonCoupling(end: number): Part['shapes'] {
  return [
    box(-0.04, -0.11, 0.94, 0.08, 0.22, 0.2, 0x353d33),
    tube(point(0, 0, 1.04), point(end * 0.29, 0, 1.04), 0.048, 0x566052),
    ...drawHook(end),
    ...ovalLink(end, 0.34, 0.86, 0.12, 0.23),
    tube(
      point(end * 0.34, 0, 0.76),
      point(end * 0.39, 0, 0.62),
      0.022,
      0x636b5c,
    ),
    tube(
      point(end * 0.355, 0, 0.72),
      point(end * 0.38, 0, 0.65),
      0.038,
      0x414c3f,
    ),
    tube(
      point(end * 0.37, -0.12, 0.7),
      point(end * 0.37, 0.12, 0.7),
      0.015,
      0x69715e,
    ),
    ...ovalLink(end, 0.39, 0.53, 0.14, 0.21),
  ];
}
function ovalLink(
  end: number,
  x: number,
  z: number,
  width: number,
  height: number,
) {
  const points = Array.from({ length: 16 }, (_, i) =>
    point(
      end * (x + (Math.cos((i * Math.PI) / 8) * width) / 2),
      0,
      z + (Math.sin((i * Math.PI) / 8) * height) / 2,
    ),
  );
  return points.map((p, i) =>
    tube(p, points[(i + 1) % points.length], 0.016, 0x55604e),
  );
}
function drawHook(end: number) {
  const outline = [
    [0.22, 1.09],
    [0.38, 1.09],
    [0.46, 1.03],
    [0.46, 0.94],
    [0.41, 0.89],
    [0.35, 0.92],
    [0.35, 0.96],
    [0.4, 0.96],
    [0.4, 1.01],
    [0.32, 1.02],
    [0.22, 0.99],
  ];
  const side = (y: number) => outline.map(([x, z]) => point(end * x, y, z));
  const a = side(-0.035),
    b = side(0.035);
  return [
    surface(a, 0x596352),
    surface([...b].reverse(), 0x596352),
    ...a.map((p, i) =>
      surface(
        [p, a[(i + 1) % a.length], b[(i + 1) % a.length], b[i]],
        0x596352,
      ),
    ),
  ];
}
