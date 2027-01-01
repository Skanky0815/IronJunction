import { g42Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'g42',
  title: {
    name: 'Preußische G 4.2 · 4105',
    kind: 'Verbund · 3 T 10,5',
  },
  build() {
    return locoComparison('G 4.2', [g42Vehicle()], 36, 25.681, 20);
  },
};
