import { southBlocks } from './south-town';
import type { Town } from '../scenery';
const shops = {
  left: 'BUCHHANDLUNG',
  right: 'KURZ- & MANUFAKTURWAREN',
  front: { 1: 'TABAK & SCHREIBWAREN' },
};
export const GOODS_FRONT_BLOCK = {
  left: 653.4,
  top: 267,
  width: 43.2,
  height: 20,
  across: 2,
  along: 0,
  seed: 31,
};

export const URBAN_BLOCKS = [
  {
    left: 496.6,
    top: 109.2,
    width: 66.4,
    height: 54.8,
    across: 4,
    along: 3,
    seed: 0,
  },
  {
    left: 575,
    top: 109.2,
    width: 66.4,
    height: 54.8,
    across: 4,
    along: 3,
    seed: 31,
  },
  {
    left: 496.6,
    top: 267,
    width: 66.4,
    height: 20,
    across: 4,
    along: 0,
    seed: 73,
    shops,
  },
  {
    left: 575,
    top: 267,
    width: 66.4,
    height: 20,
    across: 4,
    along: 0,
    seed: 101,
    shops,
  },
  GOODS_FRONT_BLOCK,
  {
    left: 708.6,
    top: 267,
    width: 89.6,
    height: 20,
    across: 6,
    along: 0,
    seed: 0,
  },
];
export const TOWN_BLOCKS = [
  { x: 548.8, y: 237.7, count: 6, dx: -11.6, angle: Math.PI },
  { x: 604, y: 237.7, count: 5, dx: 11.6, angle: Math.PI },
];
export const urban: Town = {
  blocks: [...URBAN_BLOCKS, ...southBlocks].map((b) => ({
    ...b,
    lamps: blockLamps(b),
  })),
  rows: TOWN_BLOCKS,
  infill: [237.4, 253.4].flatMap((y, row) =>
    Array.from({ length: 5 }, (_, i) => ({
      x: 682.5 + i * 21,
      y,
      angle: row ? 0 : Math.PI,
    })),
  ),
  replace: ['estate', 'single-rear', 'double-rear', 'grocer'],
  buildings: [
    [558.8, 239.3, -Math.PI / 2, 'corner', 8, 'KOLONIALWAREN · E. WEBER'],
    [558.8, 250.9, -Math.PI / 2, 'row', 19],
  ],
  lamps: [497, 523, 548, 605, 631, 654].map((x) => ({ x, y: 232.2 })),
};

function blockLamps(b: Town['blocks'][number]) {
  return [
    { x: b.left + 12, y: b.top - 1.3 },
    { x: b.left + Math.min(45, b.width - 12), y: b.top - 1.3 },
    { x: b.left + 20, y: b.top + b.height + 1.3 },
    { x: b.left + b.width - 13.4, y: b.top + b.height + 1.3 },
    ...(b.along
      ? [
          { x: b.left - 1.3, y: b.top + 18 },
          { x: b.left - 1.3, y: b.top + 40 },
          { x: b.left + b.width + 1.3, y: b.top + 18 },
          { x: b.left + b.width + 1.3, y: b.top + 40 },
        ]
      : []),
  ];
}
