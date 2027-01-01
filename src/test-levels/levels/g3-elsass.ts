import { elGoodsPreview } from '../../review/g10l-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'g3-elsass',
  title: { name: 'E.L. G 3 · 1212', kind: 'Abnahme · Elsaß-Lothringen' },
  build: () => {
    const v = elGoodsPreview('g3');
    return locoComparison('G 3', [v], 40, 20 + v.length / 2, 22);
  },
};
