import { curvedSiding, levelState, parked, type TestLevel } from '../kit';
import { VIC } from '../../shared/vic-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';

export const level: TestLevel = {
  id: 'vic',
  title: { name: 'Testebene', kind: 'Badische VI c · 900' },
  build() {
    const spec = locomotiveClass(VIC.model)!;
    const loco = locomotiveVehicle(spec, 'vic-900', spec.number);
    return levelState(
      curvedSiding(160, Math.PI / 4),
      [loco],
      [parked('vic', [loco.id], 'bogen', 90, 'VI c · 900')],
    );
  },
};
