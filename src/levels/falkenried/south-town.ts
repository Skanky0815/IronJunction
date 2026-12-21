import { backyards } from './south-courts';
import { countryLane } from '../country-lanes';
import type { Decoration } from '../scenery';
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
const courts = backyards(southBlocks);
export const southRoads: TownRect[] = [
  ...courts.paths,
  [431, 385.5, 723, 7],
  [431, 452.3, 399, 7],
  [431, 519.1, 399, 7],
  ...[431, 509.4, 587.8, 666.2, 744.6, 823].flatMap((x): TownRect[] => [
    [x, 392.5, 7, 59.8],
    [x, 459.3, 7, 59.8],
  ]),
  [673.2, 486, 71.4, 4],
  [509, 526.1, 5, 80],
];
export const parkPaths = [
  ...countryLane(
    2.6,
    [512, 483],
    [535, 483],
    [547, 475],
    [565, 475],
    [576, 484],
    [576, 498],
    [567, 506],
    [549, 506],
    [535, 494],
    [535, 483],
  ),
  ...countryLane(2.4, [547, 475], [547, 456]),
  ...countryLane(2.4, [567, 506], [567, 522]),
  ...countryLane(2.2, [576, 484], [591, 484]),
];
export const market: Decoration[] = [
  {
    kind: 'model',
    variant: 'market',
    p: { x: 700, y: 479 },
    z: 0.018,
    angle: 0,
  },
  {
    kind: 'model',
    variant: 'kiosk',
    p: { x: 689, y: 502 },
    z: 0.018,
    angle: Math.PI,
  },
  {
    kind: 'model',
    variant: 'fountain',
    p: { x: 726, y: 501 },
    z: 0.018,
    angle: 0,
  },
];
const park = [
  [524, 466],
  [531, 471],
  [526, 477],
  [540, 463],
  [541, 473],
  [555, 467],
  [563, 470],
  [575, 465],
  [581, 473],
  [524, 492],
  [530, 499],
  [524, 506],
  [537, 512],
  [546, 514],
  [556, 511],
  [580, 510],
  [581, 502],
  [551, 482],
  [556, 484],
  [570, 489],
  [558, 499],
  [544, 493],
];
const shrubs: Settlement['trees'] = park.flatMap(([x, y], i) =>
  Array.from({ length: 3 }, (_, k) => ({
    kind: k % 2 ? ('hazel' as const) : ('bramble' as const),
    x: x + 2 * Math.cos(i + k),
    y: y + 2 * Math.sin(i + k),
    scale: 0.7 + 0.13 * k,
    pose: i % 4,
  })),
);
const canopy: Settlement['trees'] = [
  ...courts.trees,
  ...park,
  ...[473, 552, 631, 710, 789, 858, 925, 990, 1065].flatMap((x) =>
    [x - 20, x, x + 20].map((v) => [v, 381]),
  ),
  ...[472, 511].flatMap((y) => [689, 703, 717, 731].map((x) => [x, y])),
].map(([x, y], i) => ({
  x,
  y,
  kind: i % 5 === 1 ? 'birch' : i % 3 ? 'maple' : 'oak',
  scale: 0.72 + (i % 4) * 0.08,
  pose: i % 3,
}));

export const southTrees = [...canopy, ...shrubs];
export const southFurniture: Settlement['furniture'] = [
  ...courts.items,
  { variant: 'bench', x: 562, y: 478, angle: 0 },
  { variant: 'bench', x: 573, y: 495, angle: Math.PI / 2 },
  { variant: 'bench', x: 709, y: 504, angle: 0 },
  { variant: 'pond', x: 562, y: 492, angle: 0 },
  { variant: 'bench', x: 547, y: 484, angle: Math.PI },
  { variant: 'bench', x: 550, y: 501, angle: 0 },
  { variant: 'memorial', x: 727, y: 479, angle: 0 },
  { variant: 'pump', x: 716, y: 495, angle: 0 },
  { variant: 'advert', x: 680, y: 496, angle: 0 },
];
