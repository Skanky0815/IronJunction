import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { t18Models, t18Numbers } from '../../shared/t18-geometry';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 't18el',
  title: { name: t18Models.elsass + ' · 8419', kind: 'Abnahme' },
  build: () =>
    locoComparison(
      'T 18',
      [
        locomotiveVehicle(
          locomotiveClass(t18Models.elsass)!,
          'probe-t18el',
          t18Numbers.elsass,
        ),
      ],
      36,
      18,
      16,
    ),
};
