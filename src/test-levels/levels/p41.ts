import { p41Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'p41',
  title: {
    name: 'Preußische P 4.1 · Cassel 1827',
    kind: 'Abnahme · 3 T 15',
  },
  build() {
    return locoComparison('P 4.1', [p41Vehicle()], 36, 26.2055, 20);
  },
};
