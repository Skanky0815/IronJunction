import type { Distribution, Lot } from '../definition';
const west: Lot[] = [
  ['Seefisch', 'nm', 2],
  ['Stückgut', 'gmlcab', 2, 26],
  ['Kohle', 'ommk', 10, 200, 'ommk'],
  ['Kohle', 'otmmk', 4],
  ['Kohle', 'omku', 4],
  ['Ton', 'ommk', 3],
  ['Ziegel', 'omk', 2],
];
const east: Lot[] = [
  ['Expressgut', 'iic13', 1],
  ['Kartoffeln', 'sax316', 9, 135, 'sax316cab'],
  ['Mehl', 'g', 3],
  ['Getreidesäcke', 'g', 2],
  ['Salz', 'g', 1],
  ['Stückgut', 'sax316cab', 2],
  ['Schnittholz', 'ssml', 3],
  ['Kohle', 'saxA10cab', 3],
  ['Kohle', 'saxA6cab', 2],
];
export const COAL_THRESHOLD = 396;
const coal: Lot[] = [
  ['Kohle', 'omk', 20],
  ['Kohle', 'ommk', 5],
];

const fromWest = ['Westmark', 'grossstadt', 'westhafen'];
export const freight: Distribution = {
  hub: 'westhafen',
  alternatives: [['falkenried', 'lindenau']],
  paths: {
    falkenried: ['falkenried'],
    grossstadt: ['grossstadt'],
    eichenfeld: ['grossstadt', 'eichenfeld'],
    rosenburg: ['rosenburg'],
    oststadt: ['rosenburg', 'oststadt'],
    lindenau: ['rosenburg', 'lindenau'],
    kleinwalde: ['rosenburg', 'lindenau', 'kleinwalde'],
  },
  stores: ['f1', 'f2', 'k2', 'l1', 'k1'],
  replenishable: ['eichenfeld'],
  transferEngine: 't93',
  transferFleet: ['t93', 'g80', 'g54', 'g10'],
  transferSpeed: 30,
  importSpeed: 40,
  maxLength: 300,
  maxWagons: 27,
  wait: 300,
  collectionWindow: 25 * 60,
  headway: 12 * 60,
  minimum: { Salz: 12 },
  imports: [
    {
      number: 6102,
      returnNumber: 6103,
      engine: 'Preußische G 12.1',
      offset: 0,
      path: fromWest,
      lots: west,
    },
    {
      number: 6101,
      returnNumber: 6104,
      engine: 'Sächsische XIII H (1917)',
      offset: 600,
      path: ['Ostheide', 'oststadt', 'rosenburg', 'westhafen'],
      lots: east,
    },
    {
      number: 6112,
      returnNumber: 6113,
      engine: 'Preußische G 12.1',
      offset: 36 * 60,
      path: fromWest,
      lots: coal,
      threshold: ['Kohle', COAL_THRESHOLD],
      label: 'Kohleganzzug',
    },
  ],
};
