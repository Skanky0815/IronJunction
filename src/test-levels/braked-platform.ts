import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { locomotiveClass } from '../simulation/locomotive-classes';

import { applyCommand } from '../simulation/engine';
import { locomotiveVehicle } from '../simulation/locomotive-vehicle';
import { curvedSiding, levelState, parked, type TestLevel } from './kit';
import { bay309Wagon, bay313Wagon } from './bay313-wagon';
import { bayPlatformWagon } from './bay-platform-wagon';

const names = {
  bay309: 'Bayern · O Blatt 309',
  bay313: 'Bayern · O Blatt 313 I',
  bay351: 'Bayern · Rm Bay 01 · Blatt 351',
  bay356: 'Bayern · Sml Blatt 356',
};
type BrakedPlatform = keyof typeof names;
function formation(key: BrakedPlatform, end?: 1 | -1) {
  const spec = locomotiveClass('Bayerische D XI')!;
  const loco = locomotiveVehicle(spec, 'dxi-1', spec.number);
  const wagon = key === 'bay309' ? bay309Wagon : bay313Wagon;
  const cars =
    key === 'bay313' || key === 'bay309'
      ? [
          wagon(end !== -1),
          wagon(false, key === 'bay309' ? 'gravel' : 'coal', 1),
          wagon(true, 'coal', 2),
        ]
      : ['empty', 'boards', 'logs'].map((mode, i) =>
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
    names[key],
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
        kind: 'D XI · ' + names[key],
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
