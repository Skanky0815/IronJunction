import { g41Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'g41',
  title: {
    name: 'Preußische G 4.1 · 4104',
    kind: '12 bar · 3 T 12',
  },
  build() {
    return locoComparison('G 4.1', [g41Vehicle()], 36, 25.4115, 20);
  },
};
