import { s5ElVehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 's5el',
  title: {
    name: 'E.L. S 5 · 501',
    kind: 'Abnahme · A 18 · 2’2’ T 18',
  },
  build() {
    return locoComparison('S 5', [s5ElVehicle()], 36, 26.825, 20);
  },
};
