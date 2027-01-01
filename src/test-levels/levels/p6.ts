import { p6Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'p6',
  title: {
    name: 'Preußische P 6 · 2124',
    kind: 'Henschel 1909 · 2′2′ T 16',
  },
  build() {
    return locoComparison('P 6', [p6Vehicle()], 36, 26.804, 20);
  },
};
