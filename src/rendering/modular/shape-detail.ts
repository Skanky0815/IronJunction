import type { Box, Surface, Tube } from './assembly';

export type DetailLevel = 0 | 1 | 2;
type Kind = 'town' | 'building' | 'vehicle' | 'wire';
const limits = {
  town: [0.76, 0.18],
  building: [0.45, 0.16],
  vehicle: [0.25, 0.095],
  wire: [0.35, 0.135],
};
let active: Kind | undefined;

export function withDetail<T>(kind: Kind | undefined, build: () => T) {
  const previous = active;
  active = kind;
  try {
    return build();
  } finally {
    active = previous;
  }
}

function surfaceSize({ points }: Surface) {
  const [a] = points;
  let x = 0,
    y = 0,
    z = 0;
  for (let i = 2; i < points.length; i++) {
    const b = points[i - 1],
      c = points[i];
    x += (b.y - a.y) * (c.z - a.z) - (b.z - a.z) * (c.y - a.y);
    y += (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z);
    z += (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  }
  return Math.hypot(x, y, z) / 2;
}

function townDetail(shape: Box | Tube | Surface): DetailLevel {
  if (
    shape.kind === 'surface' &&
    ['hutRoof', 'stationSlate', 'roofingFelt'].includes(shape.material ?? '')
  )
    return 0;
  const size = shape.kind === 'surface' ? surfaceSize(shape) : extent(shape);
  const [far, mid] = limits.town;
  if (size < mid * mid) return 2;
  if (shape.kind === 'tube' && shape.radius < 0.08) return 1;
  return size >= far * far ? 0 : 1;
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
  if (active === 'town') return townDetail(shape);
  if (active === 'wire' && shape.kind === 'surface') {
    const size = surfaceSize(shape);
    return size >= 0.12 ? 0 : size >= 0.015 ? 1 : 2;
  }
  const [far, mid] = limits[active],
    area = extent(shape);
  return area >= far * far ? 0 : area >= mid * mid ? 1 : 2;
}
