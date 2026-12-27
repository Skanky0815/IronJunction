import { p42Vehicle, regionalPassenger } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';

export const level: TestLevel = {
  id: 'p42-vergleich',
  title: {
    name: 'P 4.2 · Preußen, Mecklenburg und Oldenburg',
    kind: 'Abnahme · 1903, 204 und 175',
  },
  build() {
    return locoComparison(
      'P 4.2',
      [p42Vehicle(), regionalPassenger('p42m'), regionalPassenger('p42o')],
      70,
      23.8055,
      20,
    );
  },
};
