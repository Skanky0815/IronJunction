import { s52oVehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 's52o',
  title: {
    name: 'Oldenburgische S 5.2 · 210',
    kind: 'Abnahme · 2’2’ T 20',
  },
  build() {
    return locoComparison('S 5.2', [s52oVehicle()], 36, 26.8305, 20);
  },
};
