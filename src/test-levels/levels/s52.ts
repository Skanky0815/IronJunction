import { s52Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 's52',
  title: {
    name: 'Preußische S 5.2 · Halle 502',
    kind: 'Abnahme · 2’2’ T 16',
  },
  build() {
    return locoComparison('S 5.2', [s52Vehicle()], 36, 26.8805, 20);
  },
};
