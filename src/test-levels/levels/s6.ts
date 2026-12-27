import { s6Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 's6',
  title: {
    name: 'Preußische S 6 · Cöln 624',
    kind: 'Abnahme · 2’2’ T 21,5',
  },
  build() {
    return locoComparison('S 6', [s6Vehicle()], 36, 27.175, 20);
  },
};
