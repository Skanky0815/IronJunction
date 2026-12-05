import { CORRIDOR_COACH_TEMPLATES } from '../shared/corridor-coach-templates';
import type { ExpressVariant } from './express-coach-spec';
import { EXPRESS } from './express-coach-spec';
import type { Part, Vec3 } from './modular/assembly';
export const expressLength = (variant: ExpressVariant) =>
  CORRIDOR_COACH_TEMPLATES[variant].length;
export function expressModelX(variant: ExpressVariant, x: number) {
  const extra = (expressLength(variant) - EXPRESS.length) / 2;
  return x + Math.max(-1, Math.min(1, x / 7.5)) * extra;
}
export function expressLayoutParts(variant: ExpressVariant, parts: Part[]) {
  if (expressLength(variant) === EXPRESS.length) return parts;
  const map = (p: Vec3) => ({ ...p, x: expressModelX(variant, p.x) });
  return parts.map((p) => {
    if (p.id.startsWith('express:bogie:')) return p;
    return {
      ...p,
      origin: map(p.origin),
      shapes: p.shapes.map((s) => {
        if (p.origin.x) return s;
        if (s.kind === 'surface') return { ...s, points: s.points.map(map) };
        if (s.kind === 'tube')
          return { ...s, from: map(s.from), to: map(s.to) };
        return {
          ...s,
          from: map(s.from),
          size: {
            ...s.size,
            x:
              expressModelX(variant, s.from.x + s.size.x) -
              expressModelX(variant, s.from.x),
          },
        };
      }),
    };
  });
}
