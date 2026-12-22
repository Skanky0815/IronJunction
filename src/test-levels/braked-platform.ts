import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { locomotiveClass } from '../simulation/locomotive-classes';

import { applyCommand } from '../simulation/engine';
import { locomotiveVehicle } from '../simulation/locomotive-vehicle';
import { curvedSiding, levelState, parked, type TestLevel } from './kit';
import { bayPlatformWagon } from './bay-platform-wagon';

type BrakedPlatform = 'bay351' | 'bay356';
function formation(key: BrakedPlatform, end?: 1 | -1) {
  const spec = locomotiveClass('Bayerische D XI')!;
  const loco = locomotiveVehicle(spec, 'dxi-1', spec.number);
  const cars = ['empty', 'boards', 'logs'].map((mode, i) =>
    bayPlatformWagon(key, mode, i),
  );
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

function build(key: BrakedPlatform, end?: 1 | -1) {
  const cars = formation(key, end);
  const train = parked(
    key,
    cars.map((c) => c.id),
    'bogen',
    124,
    key === 'bay351'
      ? 'Bayern · Rm Bay 01 · Blatt 351'
      : 'Bayern · Sml Blatt 356',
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
export function brakedPlatformLevels(key: BrakedPlatform): TestLevel[] {
  return [
    {
      id: key,
      title: {
        name: 'Testebene',
        kind:
          key === 'bay351'
            ? 'D XI · Bayern · Rm Bay 01 · Blatt 351'
            : 'D XI · Bayern · Sml Blatt 356',
      },
      build: () => build(key),
    },
    {
      id: key + '-rangierer',
      title: { name: 'Testebene', kind: 'Rangierer am Bremserhaus' },
      build: () => build(key, 1),
    },
    {
      id: key + '-tritt',
      title: { name: 'Testebene', kind: 'Rangierer am Endtritt' },
      build: () => build(key, -1),
    },
  ];
}
