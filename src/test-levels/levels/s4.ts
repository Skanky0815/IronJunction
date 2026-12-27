import { s4Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 's4',
  title: { name: 'Preußische S 4 · Erfurt 52', kind: 'Abnahme · 2’2’ T 16' },
  build() {
    return locoComparison('S 4', [s4Vehicle()], 36, 27.105, 20);
  },
};
