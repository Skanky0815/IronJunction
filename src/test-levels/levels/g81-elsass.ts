import { elGoodsPreview } from '../../review/g10l-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'g81-elsass',
  title: { name: 'E.L. G 8.1 · 5151', kind: 'Abnahme · Elsaß-Lothringen' },
  build: () => {
    const v = elGoodsPreview('g81');
    return locoComparison('G 8.1', [v], 40, 20 + v.length / 2, 22);
  },
};
