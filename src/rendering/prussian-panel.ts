import { point } from './modular/assembly';
import { surface } from './platform-primitives';
import { G81 } from './g81-spec';

const centre = 0x0e0e11;
export const panelPaint = (color: number) =>
  color === G81.lining || color === centre;

export const panelInset = 0.031;
const halfCentre = 0.017;

export function tenderPanel(
  a: number,
  b: number,
  y: number,
  lo: number,
  hi: number,
  dividers = [a + (b - a) / 3, b - (b - a) / 3],
) {
  return [
    ...panelFrame(a, b, y, lo, hi),
    ...dividers.flatMap((x) => panelDivider(x, y, lo, hi)),
  ];
}

export function panelDivider(
  x: number,
  y: number,
  bottom: number,
  top: number,
) {
  const edges = [-panelInset, -halfCentre, halfCentre, panelInset];
  return edges.slice(1).map((right, i) => {
    const a = x + edges[i],
      b = x + right;
    const points = [
      point(a, y, bottom + panelInset),
      point(b, y, bottom + panelInset),
      point(b, y, top - panelInset),
      point(a, y, top - panelInset),
    ];
    return surface(
      y > 0 ? points.reverse() : points,
      i === 1 ? centre : G81.lining,
    );
  });
}

function normal([a, b]: number[], [x, z]: number[]) {
  const length = Math.hypot(x - a, z - b);
  return [(z - b) / length, (a - x) / length];
}
export function panelContour(
  path: number[][],
  y: number,
  width = 2 * panelInset,
) {
  const edge = width / 2,
    inner = edge * (halfCentre / panelInset);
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
