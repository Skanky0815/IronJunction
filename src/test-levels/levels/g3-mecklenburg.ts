import { g3Mecklenburg } from '../../review/g10l-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'g3-mecklenburg',
  title: { name: 'M.F.F.E. G 3 · 350', kind: 'Abnahme · Mecklenburg' },
  build: () => {
    const v = g3Mecklenburg();
    return locoComparison('G 3', [v], 40, 20 + v.length / 2, 22);
  },
};
