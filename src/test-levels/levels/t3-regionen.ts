import { regionalVehicle } from '../../review/t3-regional';
import { regionalKeys } from '../../shared/t3-regional';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 't3-regionen',
  title: {
    name: 'T 3 · Mecklenburg und Oldenburg',
    kind: 'Abnahme · fünf Bauarten',
  },
  build() {
    return locoComparison('T 3', regionalKeys.map(regionalVehicle), 66, 15, 11);
  },
};
