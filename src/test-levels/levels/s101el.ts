import { s101ElVehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 's101el',
  title: { name: 'E.L. S 10.1 · 1101', kind: 'Abnahme · de Glehn' },
  build: () => locoComparison('S 10.1', [s101ElVehicle()], 46, 33.555, 23),
};
