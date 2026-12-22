import type { Vehicle } from '../shared/types';
import { bay339Number, BAY339_MODEL } from '../shared/bay339';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { locomotiveClass } from '../simulation/locomotive-classes';

import { applyCommand } from '../simulation/engine';
import { locomotiveVehicle } from '../simulation/locomotive-vehicle';
import { curvedSiding, levelState, parked, type TestLevel } from './kit';
import { bay309Wagon, bay313Wagon } from './bay313-wagon';
import { bayPlatformWagon } from './bay-platform-wagon';

import { BAY243, bay243Number } from '../shared/bay243';
const names = {
  bay243: BAY243.model,
  bay339: BAY339_MODEL,
  bay309: 'Bayern · O Blatt 309',
  bay313: 'Bayern · O Blatt 313 I',
  bay351: 'Bayern · Rm Bay 01 · Blatt 351',
  bay356: 'Bayern · Sml Blatt 356',
};
type BrakedPlatform = keyof typeof names;
function formation(key: BrakedPlatform, end?: 1 | -1) {
  const spec = locomotiveClass('Bayerische D XI')!;
  const loco = locomotiveVehicle(spec, 'dxi-1', spec.number);
  if (key === 'bay243' && end) return [bay243Escort(end), loco];
  if (key === 'bay339' || key === 'bay243') {
    const cab = pair(true),
      plain = pair(false);
    if (!end) {
      const pg = key === 'bay243' ? bay243Escort() : escort();
      return [loco, pg, plain, { ...cab, facing: 1 as const }];
    }
    return end > 0 ? [cab, plain, loco] : [plain, cab, loco];
  }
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
function bay243Escort(facing: 1 | -1 = -1): Vehicle {
  const v = wagonVehicle(
    wagonClasses.find((w) => w.key === 'bay243')!,
    {
      id: 'pwg-1',
      administration: 'bayern',
      number: bay243Number(1),
      owner: 'K.Bay.Sts.B.',
    },
  );
  return { ...v, facing };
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

function pair(loaded: boolean): Vehicle {
  const base = wagonVehicle(
    wagonClasses.find((c) => c.key === (loaded ? 'bay339cab' : 'bay339'))!,
    {
      id: loaded ? 'holz' : 'leer',
      number: bay339Number(loaded ? 11 : 6, loaded),
      owner: 'K.Bay.Sts.B.',
      administration: 'bayern',
    },
  );
  return {
    ...base,
    load: loaded ? 20 : 0,
    cargo: loaded ? 'Rundholz' : 'Leer',
    facing: loaded ? -1 : 1,
  };
}
