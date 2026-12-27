import { s51Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 's51',
  title: {
    name: 'Preußische S 5.1 · Hannover 505',
    kind: 'Abnahme · 2’2’ T 16',
  },
  build() {
    return locoComparison('S 5.1', [s51Vehicle()], 36, 26.825, 20);
  },
};
