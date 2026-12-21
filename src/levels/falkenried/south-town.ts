import type { Town, TownRect, Settlement } from '../scenery';

const columns = [440.5, 518.9, 597.3, 675.7, 754.1];
export const southBlocks: Town['blocks'] = columns.flatMap((left, i) =>
  (i === 1 || i === 3 ? [395] : [395, 461.8]).map((top, j) => ({
    left,
    top,
    width: 66.4,
    height: 54.8,
    across: 4,
    along: 3,
    seed: 143 + i * 39 + j * 17,
    shops:
      i === 2 && !j
        ? {
            left: 'APOTHEKE',
            right: 'CAFE AM MARKT',
            front: { 1: 'SCHUHWAREN' },
          }
        : undefined,
  })),
);
export const southRoads: TownRect[] = [
  ...southBlocks.map(({ left, top }, i): TownRect => [
    left + 13,
    top + (i % 2 ? 21 : 32),
    40,
    2,
  ]),
  [431, 385.5, 723, 7],
  [431, 452.3, 399, 7],
  [431, 519.1, 399, 7],
  ...[431, 509.4, 587.8, 666.2, 744.6, 823].flatMap((x): TownRect[] => [
    [x, 392.5, 7, 59.8],
    [x, 459.3, 7, 59.8],
  ]),
  [535, 459.3, 4, 59.8],
  [539, 490, 14, 2],
  [673.2, 486, 71.4, 4],
  [509, 526.1, 5, 80],
];
export const southTrees: Settlement['trees'] = [
  ...southBlocks.map((b, i) => [b.left + (i % 2 ? 45 : 21), b.top + 27]),
  ...[473, 552, 631, 710, 789, 858, 925, 990, 1065].flatMap((x) =>
    [x - 20, x, x + 20].map((v) => [v, 381]),
  ),
  ...[472, 511].flatMap((y) =>
    [525, 550, 563, 576, 689, 703, 717, 731].map((x) => [x, y]),
  ),
].map(([x, y], i) => ({
  x,
  y,
  kind: i % 3 ? 'maple' : 'oak',
  scale: 0.72 + (i % 4) * 0.08,
  pose: i % 3,
}));

export const southFurniture: Settlement['furniture'] = [
  ...southBlocks.flatMap(({ left: x, top: y }, i): Settlement['furniture'] => [
    { variant: 'shed', x: x + (i % 2 ? 48 : 18), y: y + 17, angle: 0 },
    {
      variant: i % 3 ? 'bench' : 'pump',
      x: x + 35,
      y: y + (i % 2 ? 19 : 36),
      angle: i % 2 ? Math.PI : 0,
    },
    ...Array.from({ length: 2 + (i % 3) }, (_, j) => ({
      variant: 'garden' as const,
      x: x + (i % 2 ? 15 : 32) + j * 6,
      y: y + (i % 2 ? 33 : 22),
      angle: i % 2 ? Math.PI : 0,
    })),
  ]),
  { variant: 'pond', x: 562, y: 492, angle: 0 },
  { variant: 'bench', x: 547, y: 484, angle: Math.PI },
  { variant: 'bench', x: 547, y: 502, angle: 0 },
  { variant: 'memorial', x: 708, y: 477, angle: 0 },
  { variant: 'pump', x: 716, y: 495, angle: 0 },
  { variant: 'advert', x: 680, y: 496, angle: 0 },
];
