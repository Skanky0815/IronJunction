import { bayPlatformWagon } from '../bay-platform-wagon';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { applyCommand } from '../../simulation/engine';
import { curvedSiding, levelState, parked, type TestLevel } from '../kit';

export function bay358Wagon(mode = 'empty', index = 0) {
  return bayPlatformWagon('bay358', mode, index);
}
export const level: TestLevel = {
  id: 'bay358',
  title: { name: 'Testebene', kind: 'Bayern · Plattformwagen Blatt 358 I' },
  build: () => {
    const cars = ['empty', 'logs', 'boards'].map(bay358Wagon);
    cars[0].facing = 1;
    cars[1].facing = -1;
    cars.push(
      locomotiveVehicle(
        locomotiveClass('Bayerische D XI')!,
        'dxi-1',
        'D XI 2714',
      ),
    );
    const group = parked(
      'bay358-gruppe',
      cars.map((c) => c.id),
      'bogen',
      124,
      'Bayerische Plattformwagen',
    );
    group.movementMode = 'shunt';
    const state = levelState(curvedSiding(90, Math.PI / 4), cars, [group]);
    applyCommand(state, {
      type: 'driveTo',
      consistId: group.id,
      edgeId: 'bogen',
      distance: 243,
    });
    state.paused = true;
    return state;
  },
};
