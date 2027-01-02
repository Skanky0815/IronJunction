import { g43Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'g43',
  title: {
    name: 'Preußische G 4.3 · 4106',
    kind: 'Union · 3 T 10,5',
  },
  build() {
    return locoComparison('G 4.3', [g43Vehicle()], 36, 25.55, 20);
  },
};
