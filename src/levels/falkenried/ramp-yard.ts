import type { Point } from '../../shared/types';

const SOUTH_BEND = { from: { x: 797, y: 317 }, to: { x: 824, y: 320.3 } };

export function bend(from: Point, to: Point) {
  return Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    return {
      x: from.x + (to.x - from.x) * t,
      y: from.y + (to.y - from.y) * t * t * (3 - 2 * t),
    };
  });
}

export const southBend = bend(SOUTH_BEND.from, SOUTH_BEND.to);

export const streetEnd = [
  { x: 905, y: 314.6 },
  { x: 896, y: 320.3 },
];

const freeRampYard = [
  [800, 316.4],
  [824, 318],
  [896, 318],
  [904, 314.2],
  [910, 315.2],
  [914.8, 316.6],
  [918.8, 319.4],
  [921.4, 322.8],
  [923.4, 326],
  [925.6, 330],
  [797, 330],
  [797.2, 323],
  [798.2, 319.4],
];

const shedRampYard = [
  [640, 316],
  [676, 316],
  [679.6, 317.6],
  [682.2, 320],
  [683.8, 323],
  [684.6, 330],
  [640, 330],
];

export const rampGround: Point[][] = [freeRampYard, shedRampYard].map((yard) =>
  yard.map(([x, y]) => ({ x, y })),
);
