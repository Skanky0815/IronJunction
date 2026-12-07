import { townSite } from './town-house-placement';

export const GOODS_FRONT_BLOCK = {
  left: 653.4,
  top: 267,
  width: 43.2,
  height: 20,
  across: 2,
  along: 0,
  seed: 31,
  station: false,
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
    station: false,
  },
  {
    left: 575,
    top: 109.2,
    width: 66.4,
    height: 54.8,
    across: 4,
    along: 3,
    seed: 31,
    station: false,
  },
  {
    left: 496.6,
    top: 267,
    width: 66.4,
    height: 20,
    across: 4,
    along: 0,
    seed: 73,
    station: true,
  },
  {
    left: 575,
    top: 267,
    width: 66.4,
    height: 20,
    across: 4,
    along: 0,
    seed: 101,
    station: true,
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
    station: false,
  },
];
export type UrbanBlock = (typeof URBAN_BLOCKS)[number];
export const urbanBlockSites = () => URBAN_BLOCKS.flatMap(blockSites);
function blockSites(b: UrbanBlock) {
  const { left, top, seed } = b,
    bottom = top + b.height;
  return [
    ...blockCorners(b),
    ...Array.from({ length: b.across }, (_, i) => [
      townSite(left + 17.4 + i * 11.6, top + 4.2, Math.PI, 'row', seed + i + 2),
      townSite(
        left + 14.2 + i * 11.6,
        bottom - 4.2,
        0,
        'row',
        seed + i + 8,
        b.station && i === 1 ? 'TABAK & SCHREIBWAREN' : undefined,
      ),
    ]).flat(),
    ...blockSides(b),
  ];
}
function blockCorners(b: UrbanBlock) {
  const right = b.left + b.width,
    bottom = b.top + b.height;
  return [
    townSite(b.left + 5.8, b.top + 4.2, Math.PI, 'corner', b.seed + 1),
    townSite(right - 4.2, b.top + 5.8, -Math.PI / 2, 'corner', b.seed + 3),
    townSite(
      right - 5.8,
      bottom - 4.2,
      0,
      'corner',
      b.seed + 7,
      b.station ? 'KURZ- & MANUFAKTURWAREN' : undefined,
    ),
    townSite(
      b.left + 4.2,
      bottom - 5.8,
      Math.PI / 2,
      'corner',
      b.seed + 9,
      b.station ? 'BUCHHANDLUNG' : undefined,
    ),
  ];
}
export const URBAN_LAMPS = URBAN_BLOCKS.flatMap((b) => [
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
]).concat([497, 523, 548, 605, 631, 654].map((x) => ({ x, y: 232.2 })));

function blockSides(b: UrbanBlock) {
  const { left, top, seed } = b,
    right = left + b.width;
  return Array.from({ length: b.along }, (_, i) => [
    townSite(
      left + 4.2,
      top + 14.2 + i * 11.6,
      Math.PI / 2,
      'row',
      seed + i + 14,
    ),
    townSite(
      right - 4.2,
      top + 17.4 + i * 11.6,
      -Math.PI / 2,
      'row',
      seed + i + 18,
    ),
  ]).flat();
}
