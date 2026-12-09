import { coalCraneGoal } from '../../simulation/coal-crane-goal';
import { engineShedTrack } from '../kit-facilities';
import { falkenriedFleet, levelState, parked } from '../kit';
import type { TestLevel } from '../kit';

function build() {
  const t3 = falkenriedFleet()['lok-01'];
  t3.fuel = 1700;
  const s = levelState(
    engineShedTrack(),
    [t3],
    [parked('c1', [t3.id], 'shed', 100, 'Bereit')],
  );
  s.consists[0].head = coalCraneGoal(s, t3.id, 'bw')!.distance;
  s.paused = false;
  return s;
}

export const level: TestLevel = {
  id: 'e2e-bw-bekohlung',
  title: { name: 'Testebene', kind: 'T 3 an der Bekohlung' },
  build,
};
