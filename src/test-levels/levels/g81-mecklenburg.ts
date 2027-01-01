import { g81Mecklenburg } from '../../review/g10l-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'g81-mecklenburg',
  title: { name: 'M.F.F.E. G 8.1 · 481', kind: 'Abnahme · Mecklenburg' },
  build: () => {
    const v = g81Mecklenburg();
    return locoComparison('G 8.1', [v], 40, 20 + v.length / 2, 22);
  },
};
