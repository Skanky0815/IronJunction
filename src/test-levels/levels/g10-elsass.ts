import { g10ElVehicle } from '../../review/g10l-vehicle';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'g10-elsass',
  title: { name: 'E.L. G 10 · 5401', kind: 'Abnahme · Elsaß-Lothringen' },
  build: () => locoComparison('G 10', [g10ElVehicle()], 40, 29.456, 22),
};
