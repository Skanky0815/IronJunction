import { borriesVehicle } from '../../review/s3-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 's101b',
  title: { name: 'E.L. S 10.1 · 1105', kind: 'Abnahme · von Borries' },
  build: () => locoComparison('S 10.1', [borriesVehicle()], 46, 33.555, 23),
};
