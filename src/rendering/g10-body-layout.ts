import type { Part, Vec3 } from './modular/assembly';

export const g10BodyX = (x: number) =>
  x <= 1.85 ? x : x - Math.min(0.39, ((x - 1.85) * 0.39) / 2.27);
const compactPoint = (p: Vec3): Vec3 => ({ ...p, x: g10BodyX(p.x) });
export function g10BodyLayout(parts: Part[], brakeCab: boolean): Part[] {
  if (!brakeCab) return parts;
  return parts.map((part) => ({
    ...part,
    shapes: part.shapes.map((shape) => {
      if (shape.kind === 'surface')
        return { ...shape, points: shape.points.map(compactPoint) };
      if (shape.kind === 'tube')
        return {
          ...shape,
          from: compactPoint(shape.from),
          to: compactPoint(shape.to),
        };
      const from = compactPoint(shape.from);
      return {
        ...shape,
        from,
        size: {
          ...shape.size,
          x: g10BodyX(shape.from.x + shape.size.x) - from.x,
        },
      };
    }),
  }));
}
