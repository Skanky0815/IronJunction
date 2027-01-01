import { s7Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 's7',
  title: {
    name: 'Preußische S 7 · 703',
    kind: 'Hannover · 2′B1′ n4v · 2′2′ T 21,5',
  },
  build() {
    return locoComparison('S 7', [s7Vehicle()], 36, 27.2025, 20);
  },
};
