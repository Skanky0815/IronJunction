import { previewCity } from '../../review/city-comparison';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 't4m-vergleich',
  title: { name: 'Mecklenburgische T 4 · 714', kind: 'Abnahme' },
  build: () =>
    locoComparison(
      'T 4',
      [
        previewCity('t4m'),
        {
          ...previewCity('t4m'),
          id: 't4m-back',
          number: 'T 4 · 715',
          facing: -1,
        },
      ],
      44,
      16,
      14,
    ),
};
