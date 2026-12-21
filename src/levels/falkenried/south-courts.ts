import type { Settlement, TownRect, VillageSite } from '../scenery';

type Court = {
  paths: TownRect[];
  trees: [number, number][];
  items: VillageSite[];
};
const back = Math.PI;
const side = back / 2;

function gardens(
  x: number,
  y: number,
  count: number,
  angle = 0,
): VillageSite[] {
  return Array.from({ length: count }, (_, i) => [
    'garden',
    x + i * 6,
    y,
    angle,
  ]);
}

const courts: Court[] = [
  {
    paths: [
      [12, 27, 42, 2],
      [36, 12, 2, 15],
    ],
    trees: [
      [45, 20],
      [50, 15],
      [17, 37],
    ],
    items: [
      ...gardens(16, 17, 3),
      ['shed', 41, 14, 0],
      ['pump', 32, 25, 0],
      ['laundry', 40, 37, back],
      ['laundry', 40, 42, back],
    ],
  },
  {
    paths: [
      [27, 12, 3, 31],
      [30, 31, 20, 2],
    ],
    trees: [
      [17, 19],
      [22, 25],
      [16, 33],
      [21, 39],
      [48, 39],
    ],
    items: [
      ['bench', 24, 29, -side],
      ['pump', 33, 35, 0],
      ['bar', 43, 36, 0],
      ['shed', 49, 16, 0],
      ['shed', 45, 16, 0],
      ['laundry', 36, 22, side],
    ],
  },
  {
    paths: [
      [12, 21, 42, 2],
      [12, 36, 42, 2],
      [39, 23, 2, 13],
    ],
    trees: [
      [18, 15],
      [46, 30],
      [52, 28],
    ],
    items: [
      ...gardens(16, 34, 4, back),
      ['bench', 34, 40, 0],
      ['pump', 44, 40, 0],
      ['shed', 48, 15, 0],
      ['bed', 29, 15, 0],
    ],
  },
  {
    paths: [
      [14, 25, 38, 5],
      [43, 15, 5, 10],
    ],
    trees: [
      [17, 35],
      [23, 40],
      [50, 38],
    ],
    items: [
      ['smithy', 28, 18, 0],
      ['shed', 49, 14, 0],
      ['milk', 39, 32, back],
      ['pump', 18, 24, 0],
      ['bench', 35, 35, 0],
    ],
  },
  {
    paths: [
      [12, 28, 40, 2],
      [32, 12, 2, 16],
    ],
    trees: [
      [18, 17],
      [25, 22],
      [41, 17],
      [49, 22],
      [47, 39],
    ],
    items: [
      ['pond', 26, 38, 0],
      ['bench', 26, 32, back],
      ['bench', 37, 38, side],
      ['bar', 45, 32, 0],
      ['shed', 15, 40, 0],
    ],
  },
  {
    paths: [
      [24, 12, 2, 31],
      [26, 33, 26, 2],
    ],
    trees: [
      [17, 16],
      [19, 27],
      [14, 34],
      [34, 41],
    ],
    items: [
      ...gardens(33, 23, 4),
      ['shed', 36, 15, 0],
      ['shed', 40, 15, 0],
      ['pump', 28, 24, 0],
      ['bench', 47, 40, back],
    ],
  },
  {
    paths: [
      [13, 19, 40, 2],
      [13, 33, 40, 2],
      [31, 21, 2, 12],
    ],
    trees: [
      [15, 26],
      [47, 27],
      [51, 40],
    ],
    items: [
      ['laundry', 24, 24, 0],
      ['laundry', 24, 29, 0],
      ['pump', 34, 24, 0],
      ['bench', 40, 31, 0],
      ['shed', 20, 39, back],
      ['shed', 24, 39, back],
      ['milk', 39, 15, 0],
    ],
  },
  {
    paths: [
      [12, 27, 42, 2],
      [40, 29, 2, 14],
    ],
    trees: [
      [18, 18],
      [25, 15],
      [29, 22],
      [50, 35],
      [45, 40],
    ],
    items: [
      ...gardens(16, 39, 3, back),
      ['pump', 35, 31, 0],
      ['shed', 49, 15, 0],
      ['bench', 18, 24, 0],
      ['bed', 38, 18, 0],
      ['bed', 41, 18, 0],
    ],
  },
];

export function backyards(blocks: { left: number; top: number }[]) {
  const paths: TownRect[] = [],
    trees: number[][] = [],
    items: Settlement['furniture'] = [];
  blocks.forEach(({ left, top }, i) => {
    const court = courts[i];
    for (const [x, y, w, d] of court.paths)
      paths.push([left + x, top + y, w, d]);
    for (const [x, y] of court.trees) trees.push([left + x, top + y]);
    for (const [variant, x, y, angle] of court.items)
      items.push({ variant, x: left + x, y: top + y, angle });
  });
  return { paths, trees, items };
}
