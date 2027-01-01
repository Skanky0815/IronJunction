import { g2Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'g2',
  title: {
    name: 'Preußische G 2 · 4102',
    kind: 'Scherenlok · 3 T 10,5',
  },
  build() {
    return locoComparison('G 2', [g2Vehicle()], 36, 25.4115, 20);
  },
};
