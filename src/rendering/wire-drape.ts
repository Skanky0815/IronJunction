import { point, transform } from './modular/assembly';
import type { Box, BoxFace, PlacedPart, Vec3 } from './modular/assembly';

type Lift = (p: { x: number; y: number }) => number;
type Shape = PlacedPart['shapes'][number];

const FACES: [BoxFace, number[][]][] = [
  [
    'zMin',
    [
      [0, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
      [1, 0, 0],
    ],
  ],
  [
    'zMax',
    [
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
    ],
  ],
  [
    'yMin',
    [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1],
    ],
  ],
  [
    'yMax',
    [
      [1, 1, 0],
      [0, 1, 0],
      [0, 1, 1],
      [1, 1, 1],
    ],
  ],
  [
    'xMax',
    [
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
      [1, 0, 1],
    ],
  ],
  [
    'xMin',
    [
      [0, 1, 0],
      [0, 0, 0],
      [0, 0, 1],
      [0, 1, 1],
    ],
  ],
];

function boxSurfaces(b: Box): Shape[] {
  return FACES.map(([name, corners]) => {
    const style = b.faceStyles?.[name];
    return {
      kind: 'surface',
      color: style?.color ?? b.color,
      material: style ? style.material : b.material,
      alpha: b.alpha,
      underlay: b.underlay,
      points: corners.map(([x, y, z]) =>
        point(
          b.from.x + b.size.x * x,
          b.from.y + b.size.y * y,
          b.from.z + b.size.z * z,
        ),
      ),
    };
  });
}

export function shearPart(part: PlacedPart, lift: Lift): PlacedPart {
  const raise = (p: Vec3) => ({
    ...p,
    z: p.z + lift(transform(p, part.position, part.angle)),
  });
  const shear = (shape: Shape): Shape[] => {
    if (shape.kind === 'box') return boxSurfaces(shape).flatMap(shear);
    if (shape.kind === 'tube')
      return [{ ...shape, from: raise(shape.from), to: raise(shape.to) }];
    return [{ ...shape, points: shape.points.map(raise) }];
  };
  return { ...part, shapes: part.shapes.flatMap(shear) };
}
