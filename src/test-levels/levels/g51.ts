import { g51Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'g51',
  title: {
    name: 'Preußische G 5.1 · 4107',
    kind: 'Adamsachse · 3 T 12',
  },
  build() {
    return locoComparison('G 5.1', [g51Vehicle()], 36, 25.4115, 20);
  },
};
