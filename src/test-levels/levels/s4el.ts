import { s4ElVehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 's4el',
  title: { name: 'Elsaß-Lothringische S 4 · 401', kind: 'Abnahme · 3 T 15' },
  build: () => locoComparison('S 4', [s4ElVehicle()], 36, 26.15, 20),
};
