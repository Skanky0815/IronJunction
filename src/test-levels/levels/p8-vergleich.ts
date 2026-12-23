import { previewP8 } from '../../review/p8-comparison';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'p8-vergleich',
  title: { name: 'P 8 · Preußen und Baden', kind: '2424 · 1153 (1922)' },
  build: () =>
    locoComparison(
      'P 8',
      [previewP8('preussen'), previewP8('baden')],
      48,
      23,
      21,
    ),
};
