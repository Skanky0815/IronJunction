import { p10Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'p10',
  title: {
    name: 'Preußische P 10 · 2109',
    kind: 'K.P.E.V. (fiktiv) · 1′D1′ h3 · 2′2′ T 31,5',
  },
  build() {
    return locoComparison('P 10', [p10Vehicle()], 36, 29.445, 20);
  },
};
