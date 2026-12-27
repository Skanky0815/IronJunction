import { p42Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'p42',
  title: {
    name: 'Preußische P 4.2 · Hannover 1903',
    kind: 'Abnahme · 2’2’ T 16',
  },
  build() {
    return locoComparison('P 4.2', [p42Vehicle()], 36, 26.8055, 20);
  },
};
