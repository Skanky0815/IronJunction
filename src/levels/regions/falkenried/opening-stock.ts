import type { OpeningStock } from '../definition';

export const openingStock: OpeningStock = {
  westhafen: [
    ['nm', 60201, 1, 'F1'],
    ['omk', 60202, 2, 'K1'],
    ['smlru', 60204, 1, 'L1'],
    ['g', 60205, 2, 'F2'],
    ['nm', 60207, 5, 'F1', 'k1', 70],
    ['omk', 60212, 4, 'K1', 'k2', 86],
    ['g', 60216, 2, 'L1', 'l1', 150],
    ['smlru', 60218, 1, 'L1', 'f1', 97],
  ],
  falkenried: [
    ['omk', 41201, 3, 'Gl4'],
    ['g', 41204, 3, 'Gl4'],
    ['smlru', 41207, 2, 'Gl4', 'saw', 155],
    ['g', 41209, 1, 'Gl4', 'goodsShed', 125],
  ],
  kleinwalde: [
    ['omk', 60401, 1, 'Holzplatz'],
    ['g', 60402, 2, 'Rampe'],
    ['smlru', 60404, 1, 'Holzplatz', 'loading', 80],
    ['g', 60405, 1, 'Rampe', 'kwRamp', 36],
  ],
  lindenau: [
    ['omk', 60301, 1, 'L5'],
    ['smlru', 60302, 1, 'L5'],
    ['g', 60303, 1, 'L4'],
    ['smlru', 60304, 3, 'L5'],
  ],
  grossstadt: [
    ['g', 60501, 6, 'G5'],
    ['iic13', 60507, 2, 'G6'],
  ],
  rosenburg: [['g', 60601, 2, 'R3']],
  oststadt: [
    ['omk', 60701, 4, 'O3'],
    ['g', 60705, 2, 'O3'],
  ],
  eichenfeld: [['omk', 60801, 4, 'L']],
};
