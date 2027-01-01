import { p7Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'p7',
  title: {
    name: 'Preußische P 7 · 2303',
    kind: 'Frankfurt · 2′C n4v · 2′2′ T 16',
  },
  build() {
    return locoComparison('P 7', [p7Vehicle()], 36, 27.025, 20);
  },
};
