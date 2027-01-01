import { s3ElVehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 's3el',
  title: { name: 'Elsaß-Lothringische S 3 · 201', kind: 'Abnahme · 3 T 15' },
  build: () => locoComparison('S 3', [s3ElVehicle()], 36, 26.15, 20),
};
