import { point, type Part, type Vec3 } from './modular/assembly';
import { p8Component } from './p8-components';
import { P8_SAND_HINGE, P8_WATER_HINGE } from './p8-hatch-points';
import type { P8Motion } from './p8-motion';

export function p8Hatches(parts: Part[], motion: P8Motion) {
  return parts.map((p) => {
    if (p.id === 'p8:sand-lid')
      return rotated(p, P8_SAND_HINGE, motion.sand, 'x');
    if (p.id === 'p8:water-lid')
      return rotated(p, P8_WATER_HINGE, motion.water, 'y');
    return p;
  });
}

function rotated(part: Part, pivot: Vec3, value: number, axis: 'x' | 'y') {
  const angle = Math.max(0, Math.min(1, value)) * Math.PI * 0.48;
  const convert = (p: Vec3) => {
    const x = p.x - pivot.x,
      y = p.y - pivot.y,
      z = p.z - pivot.z;
    const c = Math.cos(angle),
      s = Math.sin(angle);
    return axis === 'x'
      ? point(p.x, pivot.y + y * c - z * s, pivot.z + y * s + z * c)
      : point(pivot.x + x * c - z * s, p.y, pivot.z + x * s + z * c);
  };
  const surfaces = part.shapes.flatMap((shape) =>
    shape.kind === 'box' ? boxFaces(shape) : [shape],
  );
  return p8Component(
    [{ ...part, shapes: surfaces }],
    convert,
    part.parent === 'p8:tender' ? 'tender' : 'engine',
  )[0];
}

export function boxFaces(
  shape: Extract<Part['shapes'][number], { kind: 'box' }>,
) {
  const a = shape.from,
    b = point(a.x + shape.size.x, a.y + shape.size.y, a.z + shape.size.z);
  const vertices = [
    point(a.x, a.y, a.z),
    point(b.x, a.y, a.z),
    point(b.x, b.y, a.z),
    point(a.x, b.y, a.z),
    point(a.x, a.y, b.z),
    point(b.x, a.y, b.z),
    point(b.x, b.y, b.z),
    point(a.x, b.y, b.z),
  ];
  return [
    [0, 3, 2, 1],
    [4, 5, 6, 7],
    [0, 1, 5, 4],
    [1, 2, 6, 5],
    [2, 3, 7, 6],
    [3, 0, 4, 7],
  ].map((indices) => ({
    kind: 'surface' as const,
    points: indices.map((i) => vertices[i]),
    color: shape.color,
    material: shape.material,
  }));
}
