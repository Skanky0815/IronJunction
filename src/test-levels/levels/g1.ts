import { g1Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'g1',
  title: {
    name: 'Preußische G 1 · 4101',
    kind: 'Ostbahn · 2 T 8',
  },
  build() {
    return locoComparison('G 1', [g1Vehicle()], 36, 25.4115, 20);
  },
};
