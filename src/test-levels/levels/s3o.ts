import { s3oVehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 's3o',
  title: {
    name: 'Oldenburgische S 3 · 151',
    kind: 'Abnahme · 2’2’ T 20',
  },
  build() {
    return locoComparison('S 3', [s3oVehicle()], 36, 26.7305, 20);
  },
};
