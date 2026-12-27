import { p32Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'p32',
  title: {
    name: 'Preußische P 3.2 · Hannover 1731',
    kind: 'Abnahme · 3 T 10,5',
  },
  build() {
    return locoComparison('P 3.2', [p32Vehicle()], 36, 25.609, 20);
  },
};
