import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { p8Part } from './p8-spec';
type Shape = Part['shapes'][number];
export function p8Component(
  parts: Part[],
  convert: (p: Vec3) => Vec3,
  parent = 'engine',
) {
  return parts.map((part) => {
    const at = (p: Vec3) =>
      convert(
        point(p.x + part.origin.x, p.y + part.origin.y, p.z + part.origin.z),
      );
    return p8Part(
      part.id.replace(/^[^:]+:/, ''),
      part.shapes.map((s) => componentShape(s, at)),
      parent,
    );
  });
}
function componentShape(shape: Shape, at: (p: Vec3) => Vec3): Shape {
  if (shape.kind === 'surface')
    return { ...shape, points: shape.points.map(at) };
  if (shape.kind === 'tube')
    return { ...shape, from: at(shape.from), to: at(shape.to) };
  const from = at(shape.from),
    far = at(
      point(
        shape.from.x + shape.size.x,
        shape.from.y + shape.size.y,
        shape.from.z + shape.size.z,
      ),
    );
  return {
    ...shape,
    from,
    size: point(far.x - from.x, far.y - from.y, far.z - from.z),
  };
}
