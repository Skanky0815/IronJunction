import type { Vec3 } from './assembly';
import { dominantAxis, shapeSpan } from './shape-override';
import type { OverrideBox, Shape } from './shape-override';

type Map3 = { from: Vec3; to: Vec3; k: Vec3 };
const SIZE = { x: 'length', y: 'width', z: 'height' } as const;

const factor = (size: number, target: number) => (size > 0 ? target / size : 1);
const mapped = (p: Vec3, m: Map3): Vec3 => ({
  x: m.to.x + (p.x - m.from.x) * m.k.x,
  y: m.to.y + (p.y - m.from.y) * m.k.y,
  z: m.to.z + (p.z - m.from.z) * m.k.z,
});

function radiusFactor(from: Vec3, to: Vec3, k: Vec3) {
  const along = dominantAxis(from, to);
  const across = (['x', 'y', 'z'] as const).filter((a) => a !== along);
  return (k[across[0]] + k[across[1]]) / 2;
}

function mapShape(s: Shape, m: Map3): Shape {
  if (s.kind === 'surface')
    return { ...s, points: s.points.map((p) => mapped(p, m)) };
  if (s.kind === 'tube')
    return {
      ...s,
      from: mapped(s.from, m),
      to: mapped(s.to, m),
      radius: s.radius * radiusFactor(s.from, s.to, m.k),
    };
  const size = {
    x: s.size.x * m.k.x,
    y: s.size.y * m.k.y,
    z: s.size.z * m.k.z,
  };
  return { ...s, from: mapped(s.from, m), size };
}

export function fitShapes(shapes: Shape[], box: OverrideBox): Shape[] {
  const { min, max } = shapeSpan(shapes);
  const k = { x: 1, y: 1, z: 1 };
  for (const a of ['x', 'y', 'z'] as const)
    k[a] = factor(max[a] - min[a], box[SIZE[a]]);
  const to = { x: box.x, y: box.y, z: box.z };
  return shapes.map((s) => mapShape(s, { from: min, to, k }));
}
