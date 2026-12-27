import { p2Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'p2',
  title: {
    name: 'Preußische P 2 · 1501',
    kind: 'Abnahme · 3 T 10,5',
  },
  build() {
    return locoComparison('P 2', [p2Vehicle()], 36, 25.4115, 20);
  },
};
