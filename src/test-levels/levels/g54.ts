import { g54Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'g54',
  title: {
    name: 'Preußische G 5.4 · 4110',
    kind: 'Verbund · Krauss-Helmholtz · 3 T 12',
  },
  build() {
    return locoComparison('G 5.4', [g54Vehicle()], 36, 26.084, 20);
  },
};
