import { locomotiveClass } from '../../simulation/locomotive-classes';
import { ITV } from '../../shared/itv-geometry';
import { applyCommand } from '../../simulation/engine';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { wagonClasses } from '../../simulation/wagon-classes';
import { curvedSiding, levelState, parked, type TestLevel } from '../kit';

function identification(facing: 1 | -1) {
  return 'I TV · ' + (facing === 1 ? ITV.serial : '1395');
}
function engine(facing: 1 | -1) {
  const number = identification(facing);
  const loco = locomotiveVehicle(locomotiveClass(ITV.model)!, 'itv-1', number);
  return { ...loco, facing };
}

export function parkedItv(facing: 1 | -1) {
  const loco = engine(facing);
  const car = wagonVehicle(
    wagonClasses.find((w) => w.key === 'c3')!,
    { id: 'c3-1', number: 'C3 10411', owner: 'K.P.E.V.' },
  );
  const train = parked(
    'itv',
    [loco.id, car.id],
    'bogen',
    124,
    'I TV · Probefahrt',
  );
  return levelState(curvedSiding(90, Math.PI / 4), [loco, car], [train]);
}
function build(facing: 1 | -1) {
  const state = parkedItv(facing);
  applyCommand(state, {
    type: 'driveTo',
    consistId: state.consists[0].id,
    edgeId: 'bogen',
    distance: 243,
  });
  state.paused = true;
  return state;
}
const trains = (): TestLevel[] =>
  ([1, -1] as const).map((facing) => ({
    id: facing === 1 ? 'e2e-sax-itv' : 'e2e-sax-itv-rueckwaerts',
    title: {
      name: 'Testebene',
      kind: identification(facing) + ' mit C3',
    },
    build: () => build(facing),
  }));

function solo(side: 1 | -1): TestLevel {
  return {
    id: side === 1 ? 'e2e-sax-itv-rangierer' : 'e2e-sax-itv-rangierer-hinten',
    title: { name: 'Testebene', kind: 'I TV · Rangierer' },
    build: () => {
      const loco = engine(1);
      const train = parked('itv', [loco.id], 'bogen', 124, 'Rangierfahrt');
      train.shunterEnd = side;
      train.shunterSide = side;
      const state = levelState(curvedSiding(90, Math.PI / 4), [loco], [train]);
      state.paused = true;
      return state;
    },
  };
}
export const itvLevels = () => [...trains(), solo(1), solo(-1)];
