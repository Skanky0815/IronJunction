import { falkenriedFleet, levelState, parked, type TestLevel } from '../kit';
import { SIDING, siding } from '../kit-vehicles-b';
import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';

export const level: TestLevel = {
  id: 'e2e-rangierer-abteilwagen',
  title: { name: 'Testebene', kind: 'Fritz auf der Bremserhaustreppe des CC' },
  build: () => coachState('cc'),
};
export function coachState(key: string) {
  const loco = falkenriedFleet()['lok-01'];
  const coach = wagonVehicle(
    wagonClasses.find((c) => c.key === key)!,
    { id: key, number: '1', owner: 'K.P.E.V.' },
  );
  coach.facing = 1;
  return levelState(
    siding(100),
    [loco, coach],
    [parked('c1', [coach.id, loco.id], SIDING, 51, 'Bereit')],
  );
}
