import { previewCity } from '../../review/city-comparison';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 't9el-vergleich',
  title: {
    name: 'Elsaß-Lothringische T 9.3 · 7051 und T 12 · 7716',
    kind: 'Abnahme',
  },
  build: () => {
    const loco = previewCity('t9el');
    return locoComparison(
      'T 9.3',
      [loco, { ...previewCity('t12el'), facing: -1 }],
      44,
      16,
      14,
    );
  },
};
