import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { locomotiveClass } from '../../simulation/locomotive-classes';

import { applyCommand } from '../../simulation/engine';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { curvedSiding, levelState, parked, type TestLevel } from '../kit';
import { bayPlatformWagon } from '../bay-platform-wagon';

export function bay356Wagon(mode = 'empty', index = 0) {
  return bayPlatformWagon('bay356', mode, index);
}
function formation(end?: 1 | -1) {
  const spec = locomotiveClass('Bayerische D XI')!;
  const loco = locomotiveVehicle(spec, 'dxi-1', spec.number);
  const cars = ['empty', 'boards', 'logs'].map(bay356Wagon);
  cars[0].facing = end ?? 1;
  cars[1].facing = -1;
  cars[2].facing = -1;
  return end ? [...cars, loco] : [loco, escort(), ...cars];
}
function escort() {
  return wagonVehicle(
    wagonClasses.find((w) => w.key === 'pwg')!,
    { id: 'pwg-1', number: 'Pwg 4012', owner: 'K.P.E.V.' },
  );
}

function build(end?: 1 | -1) {
  const cars = formation(end);
  const train = parked(
    'bay356',
    cars.map((c) => c.id),
    'bogen',
    124,
    'Bayern · Sml Blatt 356',
  );
  train.movementMode = end ? 'shunt' : 'train';
  if (end) {
    train.shunterEnd = 1;
    train.shunterSide = end;
  }
  const track = curvedSiding(90, Math.PI / 4);
  if (!end) delete track.edges.bogen.shuntOnly;
  const state = levelState(track, cars, [train]);
  applyCommand(state, {
    type: 'driveTo',
    consistId: train.id,
    edgeId: 'bogen',
    distance: 243,
  });
  state.paused = true;
  return state;
}
export function levels(): TestLevel[] {
  return [
    {
      id: 'bay356',
      title: { name: 'Testebene', kind: 'D XI · Bayern · Sml Blatt 356' },
      build: () => build(),
    },
    {
      id: 'bay356-rangierer',
      title: { name: 'Testebene', kind: 'Rangierer am Bremserhaus' },
      build: () => build(1),
    },
    {
      id: 'bay356-tritt',
      title: { name: 'Testebene', kind: 'Rangierer am Endtritt' },
      build: () => build(-1),
    },
  ];
}
