import {
  regionalExpress as badExpress,
  isBadExpress,
} from '../shared/bad-express';
import { threeAxle, isThreeAxle } from '../shared/three-axle-coaches';
import { saxCoaches, isSaxCoach } from '../shared/sax-express';
import { bavarianCoaches, isBayCoach } from '../shared/bay-express';
import { CORRIDOR_COACH_TEMPLATES } from '../shared/corridor-coach-templates';
import type { ExpressModel } from './express-coach-spec';
import { AB6, WL6, EXPRESS } from './express-coach-spec';
import type { Part, Vec3 } from './modular/assembly';
export const expressLength = (variant: ExpressModel) =>
  isBadExpress(variant)
    ? badExpress[variant].length
    : isThreeAxle(variant)
      ? threeAxle[variant].length
      : isSaxCoach(variant)
        ? saxCoaches[variant].length
        : isBayCoach(variant)
          ? bavarianCoaches[variant].length
          : CORRIDOR_COACH_TEMPLATES[variant].length;
export const expressPivot = (variant: ExpressModel) =>
  isBadExpress(variant)
    ? badExpress[variant].pivot
    : variant === 'wl6u' || variant === 'wr6u'
      ? WL6.pivot
      : variant === 'ab6u'
        ? AB6.pivot
        : isThreeAxle(variant)
          ? threeAxle[variant].pivot
          : isSaxCoach(variant)
            ? saxCoaches[variant].pivot
            : isBayCoach(variant)
              ? bavarianCoaches[variant].pivot
              : EXPRESS.bogieCenter;
export function expressModelX(variant: ExpressModel, x: number) {
  return coachLayoutX(expressLength(variant), x);
}
export function coachLayoutX(length: number, x: number) {
  const extra = (length - EXPRESS.length) / 2;
  return x + Math.max(-1, Math.min(1, x / 7.5)) * extra;
}
export function expressLayoutParts(variant: ExpressModel, parts: Part[]) {
  return coachLayoutParts(expressLength(variant), parts);
}
export function coachLayoutParts(length: number, parts: Part[]) {
  if (length === EXPRESS.length) return parts;
  const map = (p: Vec3) => ({ ...p, x: coachLayoutX(length, p.x) });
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
              coachLayoutX(length, s.from.x + s.size.x) -
              coachLayoutX(length, s.from.x),
          },
        };
      }),
    };
  });
}
