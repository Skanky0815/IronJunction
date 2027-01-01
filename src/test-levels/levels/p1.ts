import { p1Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'p1',
  title: {
    name: 'Preußische P 1 · 2101',
    kind: 'Ruhr-Sieg-Typ · 3 T 10,5',
  },
  build() {
    return locoComparison('P 1', [p1Vehicle()], 36, 25.4115, 20);
  },
};
