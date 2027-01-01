import { p31MVehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'p31m',
  title: {
    name: 'Mecklenburgische P 3.1 · 101',
    kind: 'Abnahme · 3 T 12',
  },
  build() {
    return locoComparison('P 3.1', [p31MVehicle()], 36, 25.446, 20);
  },
};
