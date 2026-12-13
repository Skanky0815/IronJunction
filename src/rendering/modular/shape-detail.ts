import type { Box, Surface, Tube } from './assembly';

export type DetailLevel = 0 | 1 | 2;
type Kind = 'building' | 'vehicle' | 'wire';
const limits = {
  building: [0.45, 0.16],
  vehicle: [0.25, 0.095],
  wire: [0.35, 0.135],
};
let active: Kind | undefined;

export function withDetail<T>(kind: Kind, build: () => T) {
  const previous = active;
  active = kind;
  try {
    return build();
  } finally {
    active = previous;
  }
}

function extent(shape: Box | Tube | Surface) {
  if (shape.kind === 'box') {
    const { x, y, z } = shape.size;
    return Math.max(x * y, y * z, x * z);
  }
  if (shape.kind === 'tube') {
    const { from: a, to: b, radius: r } = shape;
    return 2 * r * Math.max(2 * r, Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z));
  }
  const [a, ...rest] = shape.points;
  let span = 0;
  for (const p of rest)
    span = Math.max(
      span,
      (p.x - a.x) ** 2 + (p.y - a.y) ** 2 + (p.z - a.z) ** 2,
    );
  return span;
}

export function shapeDetail(shape: Box | Tube | Surface): DetailLevel {
  if (shape.kind === 'surface' && shape.detail !== undefined)
    return shape.detail;
  if (!active) return 0;
  const [far, mid] = limits[active],
    area = extent(shape);
  return area >= far * far ? 0 : area >= mid * mid ? 1 : 2;
}
