import { applyCommand } from '../../simulation/engine';
import { GT44 } from '../../shared/gt44-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { curvedSiding, levelState, parked, type TestLevel } from '../kit';

export function gt44Vehicle() {
  const engine = locomotiveClass(GT44.model)!;
  return locomotiveVehicle(engine, 'gt44-5751', engine.number);
}
export const gt44Level: TestLevel = {
  id: 'e2e-bay-gt44',
  title: { name: 'Testebene', kind: 'Gt 2×4/4 · 5751' },
  build: () => {
    const loco = gt44Vehicle();
    const train = parked('gt44', [loco.id], 'bogen', 124, 'Mallet · 5751');
    const state = levelState(
      curvedSiding(90, Math.PI / 4, 180),
      [loco],
      [train],
    );
    state.paused = true;
    return state;
  },
};

export function gt44DriveLevel(facing: 1 | -1): TestLevel {
  return {
    id: 'e2e-bay-gt44-fahrt' + (facing < 0 ? '-rueckwaerts' : ''),
    title: { name: 'Testebene', kind: 'Gt 2×4/4 · Probefahrt' },
    build: () => {
      const loco = gt44Vehicle();
      loco.facing = facing;
      const train = parked('gt44', [loco.id], 'bogen', 78, 'Mallet · 5751');
      const state = levelState(curvedSiding(90, 0.15, 180), [loco], [train]);
      applyCommand(state, {
        type: 'driveTo',
        consistId: train.id,
        edgeId: 'bogen',
        distance: 143,
      });
      state.paused = true;
      return state;
    },
  };
}
