import { s10Vehicle, s101Vehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 's10',
  title: {
    name: 'Preußische S 10 und S 10.1',
    kind: 'Abnahme · Vierling und Verbund',
  },
  build: () =>
    locoComparison('S 10', [s10Vehicle(), s101Vehicle()], 52, 24.375, 24),
};
