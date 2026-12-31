import { p41oVehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'p41o',
  title: {
    name: 'Oldenburgische P 4.1 · 107',
    kind: 'Abnahme · 3 T 12',
  },
  build() {
    return locoComparison('P 4.1', [p41oVehicle()], 36, 25.6315, 20);
  },
};
