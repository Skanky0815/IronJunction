import { p2MVehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'p2m',
  title: {
    name: 'Mecklenburgische P 2 · 60',
    kind: 'Abnahme · 3 T 10,5',
  },
  build() {
    return locoComparison('P 2', [p2MVehicle()], 36, 25.3865, 20);
  },
};
