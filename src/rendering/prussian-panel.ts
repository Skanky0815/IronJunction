import { point } from './modular/assembly';
import { surface } from './platform-primitives';
import { G81 } from './g81-spec';

const centre = 0x0e0e11;
export const panelPaint = (color: number) =>
  color === G81.lining || color === centre;

function normal([a, b]: number[], [x, z]: number[]) {
  const length = Math.hypot(x - a, z - b);
  return [(z - b) / length, (a - x) / length];
}
export function panelContour(path: number[][], y: number, width = 0.062) {
  const edge = width / 2,
    inner = edge * (17 / 31);
  const n = path.length;
  const edges = path.map(([x, z], i) => {
    const [a, b] = normal(path[(i + n - 1) % n], path[i]);
    const [u, v] = normal(path[i], path[(i + 1) % n]);
    const k = 1 / (1 + a * u + b * v);
    return (d: number) => point(x + d * k * (a + u), y, z + d * k * (b + v));
  });
  return edges.flatMap((start, i) => {
    const end = edges[(i + 1) % n];
    const band = (l: number, r: number, color: number) => {
      const points = [start(l), end(l), end(r), start(r)];
      return surface(y < 0 ? points.reverse() : points, color);
    };
    return [
      band(-edge, -inner, G81.lining),
      band(-inner, inner, centre),
      band(inner, edge, G81.lining),
    ];
  });
}
export function panelFrame(
  a: number,
  b: number,
  y: number,
  lo: number,
  hi: number,
) {
  return panelContour(
    [
      [a, lo],
      [b, lo],
      [b, hi],
      [a, hi],
    ],
    y,
  );
}
