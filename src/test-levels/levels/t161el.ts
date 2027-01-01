import { T161_EL } from '../../shared/t161-geometry';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { locomotiveClass } from '../../simulation/locomotive-classes';
export const level: TestLevel = {
  id: 't161el',
  title: { name: T161_EL.model + ' · 8114', kind: 'Abnahme' },
  build: () =>
    locoComparison(
      'T 16.1',
      [
        locomotiveVehicle(
          locomotiveClass(T161_EL.model)!,
          'probe-t161el',
          T161_EL.number,
        ),
      ],
      36,
      18,
      15,
    ),
};
