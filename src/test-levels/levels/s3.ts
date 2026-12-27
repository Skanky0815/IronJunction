import { s3Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 's3',
  title: { name: 'Preußische S 3 · Frankfurt 233', kind: 'Abnahme · 3 T 15' },
  build() {
    return locoComparison('S 3', [s3Vehicle()], 36, 26.15, 20);
  },
};
