import { g12Vehicle } from '../../review/g10l-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'g12-elsass',
  title: { name: 'E.L. G 12 · 5563', kind: 'Abnahme · Elsaß-Lothringen' },
  build: () =>
    locoComparison(
      'G 12 · 5563',
      [g12Vehicle('elsass')],
      40,
      29.247500000000002,
      23,
    ),
};
