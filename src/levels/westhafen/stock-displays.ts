import { source, type StockDisplay } from '../stock-displays';
export const COAL_PIVOTS = [21, 56, 91];
export const YARD_ORIGIN = { x: 259, y: 75 };
const building = 'waterfrontBuilding';
const row = (positions: number[], y: number, z: number) =>
  positions.map((x) => ({ x, y, z }));
const yard = [-70, -30, 8, 71, 112, 163, 210, 239].map(
  (x) => x + YARD_ORIGIN.x,
);

export const harbourDisplays: StockDisplay[] = [
  {
    id: 'fish',
    building,
    model: 'piles',
    material: 'boxes',
    origin: 'quayEnd',
    sources: [source('k1', 'Seefisch')],
    slots: row([-90, -101, -85, -106], -48.6, 0.8),
  },
  {
    id: 'timber',
    building,
    model: 'piles',
    material: 'boards',
    origin: 'quayEnd',
    sources: [source('f1', 'Schnittholz')],
    slots: row([-108, -114, -120, -126], -30.4, 0.8),
  },
  {
    id: 'food',
    building,
    model: 'piles',
    material: 'boxes',
    origin: 'quay',
    sources: [source('f2', 'Kartoffeln')],
    slots: row([-124, -106, -61, -32, 28, 51, 136, 160], -28, 0.8),
  },
  {
    id: 'quay',
    building,
    model: 'piles',
    material: 'boxes',
    origin: 'quay',
    sources: [source('l1', 'Stückgut')],
    slots: row(
      [10, 23, 46, 57, 79, 91, 112, 124, 145, 171, 182].flatMap((x) => [
        x,
        x + 1.83,
      ]),
      -2.62,
      0.46,
    ),
  },
  {
    id: 'coalYard',
    building,
    model: 'piles',
    material: 'coal',
    origin: { node: 'k2e' },
    sources: [source('k2', 'Kohle')],
    slots: row(COAL_PIVOTS, 0, 0.038),
  },
  {
    id: 'yard',
    building,
    model: 'piles',
    material: 'boxes',
    origin: 'world',
    sources: [
      source(
        'g4',
        'Seefisch',
        'Schnittholz',
        'Kartoffeln',
        'Kohle',
        'Stückgut',
      ),
    ],
    slots: row(
      yard.map((x) => x - 12),
      YARD_ORIGIN.y,
      0.8,
    ),
  },
];
