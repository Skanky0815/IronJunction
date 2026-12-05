import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
export type ExpressVariant = 'c4u' | 'bc4u';
export const EXPRESS = {
  length: 19.775,
  bodyEnd: 9.18,
  frameEnd: 9.2375,
  bogieCenter: 6.5,
  floor: 1.3,
  halfWidth: 1.45,
  entranceHalfWidth: 0.94,
  doorBayStart: 8.14,
  eaves: 3.43,
  brown: 0x9d694b,
  green: 0x63745b,
  black: 0x282e2a,
  roof: 0xd5ccae,
};
export const expressPart = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
  parent = 'express',
): Part => ({ id: 'express:' + id, parent, origin, shapes });
export const expressColor = (variant: ExpressVariant, x: number) =>
  variant === 'bc4u' && x < -1.35 ? EXPRESS.green : EXPRESS.brown;
export const expressWindows = (variant: ExpressVariant) =>
  variant === 'c4u'
    ? Array.from({ length: 9 }, (_, i) => ({
        x: -6.72 + i * 1.68,
        width: 0.84,
      }))
    : [
        ...[-6.72, -4.57, -2.42].map((x) => ({ x, width: 1.04 })),
        ...[-0.4, 1.28, 2.96, 4.64, 6.32].map((x) => ({ x, width: 0.84 })),
      ];
