import { s102Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 's102',
  title: {
    name: 'Preußische S 10.2 · Münster 1201',
    kind: 'Drilling · 2′C h3',
  },
  build: () => locoComparison('S 10.2', [s102Vehicle()], 42, 31.6, 18),
};
