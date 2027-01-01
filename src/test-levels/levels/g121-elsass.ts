import { earlyVehicle } from '../../review/g10l-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'g121-elsass',
  title: { name: 'E.L. G 12.1 · 5551', kind: 'Abnahme · Elsaß-Lothringen' },
  build: () =>
    locoComparison(
      'G 12.1 · 5551',
      [earlyVehicle('g121-elsass')],
      40,
      30.17,
      23,
    ),
};
