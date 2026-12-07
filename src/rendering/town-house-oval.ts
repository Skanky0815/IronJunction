import { earcut } from 'pixi.js';
import type { Point } from '../shared/types';
import { plazaOval, plazaTreePit } from './town-house-oval-layout';
import { point, type MaterialKind } from './modular/assembly';
import { surface } from './platform-primitives';

export const plazaPaving = (outer: number[][]) =>
  pavingWithHole(
    outer.map(([x, y]) => ({ x, y })),
    plazaOval(),
    0.025,
    'paving',
    0x8e8d80,
  );
export const plazaIslandPaving = () =>
  pavingWithHole(plazaOval(0.2), plazaTreePit(), 0.12, 'townPaving', 0xa1a8a6);
function pavingWithHole(
  outer: Point[],
  hole: Point[],
  z: number,
  material: MaterialKind,
  color: number,
) {
  const points = [...outer, ...hole],
    indices = earcut(
      points.flatMap((p) => [p.x, p.y]),
      [outer.length],
    );
  return Array.from({ length: indices.length / 3 }, (_, i) =>
    surface(
      indices
        .slice(i * 3, i * 3 + 3)
        .map((index) => point(points[index].x, points[index].y, z)),
      color,
      material,
    ),
  );
}
export const plazaOvalCurb = () => [
  ...ringCurb(plazaOval(), plazaOval(0.2)),
  ...ringCurb(plazaTreePit(), plazaTreePit(0.16), 0),
];
function ringCurb(outer: Point[], inner: Point[], low = 0.025) {
  return outer.flatMap((p, i) => {
    const next = (i + 1) % outer.length,
      q = outer[next],
      a = inner[i],
      b = inner[next];
    return [
      curbFace([p, q, b, a], [0.14, 0.14, 0.14, 0.14]),
      curbFace([p, q, q, p], [low, low, 0.14, 0.14]),
      curbFace([b, a, a, b], [low, low, 0.14, 0.14]),
    ];
  });
}
const curbFace = (points: Point[], heights: number[]) =>
  surface(
    points.map((p, i) => point(p.x, p.y, heights[i])),
    0x89918d,
    'townPaving',
  );
