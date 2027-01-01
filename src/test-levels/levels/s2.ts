import { s2Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 's2',
  title: {
    name: 'Preußische S 2 · 357',
    kind: 'Bauart Erfurt · 2′B n2 · 3 T 15',
  },
  build() {
    return locoComparison('S 2', [s2Vehicle()], 36, 25.8075, 20);
  },
};
