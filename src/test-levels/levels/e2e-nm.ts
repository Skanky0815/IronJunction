import type { Vehicle } from '../../shared/types';
import { beerVehicle } from '../../review/beer-vehicle';
import { esslingenVehicle } from '../../review/asset-lab-esslingen';
import { startCargo, tickCargo } from '../../simulation/cargo';
import { loadingZone } from '../../simulation/loading-zones';
import { loadAtNeighbour } from '../../simulation/economy-wagons';
import { updateTransports } from '../../simulation/economy-transport';
import { LOADING_START } from '../loading-world';
import { levelNetwork, straight } from '../kit';
import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import {
  curvedSiding,
  falkenriedFleet,
  levelState,
  parked,
  type TestLevel,
} from '../kit';

function nmWagon(i: number) {
  return {
    ...wagonVehicle(
      wagonClasses.find((c) => c.key === 'nm')!,
      {
        id: 'nm-' + i,
        number: String(18712 + i),
        owner: 'Testebene',
      },
    ),
    facing: i === 3 ? (-1 as const) : (1 as const),
  };
}

export function nmLevel() {
  const locomotive = falkenriedFleet()['lok-01'];
  const cars = [1, 2, 3].map(nmWagon);
  return levelState(
    curvedSiding(40, Math.PI / 3),
    [locomotive, ...cars],
    [
      parked('nm-gerade', [cars[0].id], 'bogen', 32, 'Nm · Einzelwagen'),
      parked(
        'nm-kurve',
        [locomotive.id, cars[1].id, cars[2].id],
        'bogen',
        120,
        'T 3 · zwei Kühlwagen in Gegenorientierung',
      ),
    ],
  );
}

function shedTrack() {
  const start = { x: 0, y: 0 },
    end = { x: 130, y: 0 };
  return levelNetwork({ start, end }, [
    {
      id: 'goodsShed',
      name: 'Güterschuppen',
      from: 'start',
      to: 'end',
      segments: straight(start, end),
    },
  ]);
}

export function nmUnloading() {
  return fishUnloading(nmWagon(1));
}
export function fishUnloading(v: Vehicle) {
  const n = shedTrack();
  n.isolatedLoadingLevel = 'falkenried';
  const zone = loadingZone(n, 'goodsShed');
  const c = parked(
    'nm-rampe',
    [v.id],
    'goodsShed',
    (zone.low + zone.high + v.length) / 2,
    'Seefisch',
  );
  const s = levelState(n, [v], [c]);
  s.time = LOADING_START;
  loadAtNeighbour(s, v, 'westhafen');
  startCargo(s, c);
  tickCargo(s, 6);
  updateTransports(s);
  return s;
}

const level: TestLevel = {
  id: 'nm',
  title: { name: 'Testebene', kind: 'Nm · Kühlwagen' },
  build: nmLevel,
};

export const levels = (): TestLevel[] => [
  level,
  stairLevel('esslingen', esslingenVehicle),
  stairLevel('nm', () => nmWagon(1)),
  stairLevel('bierwagen', () => beerVehicle(true, 1)),
  {
    id: 'esslingen',
    title: { name: 'Esslingen', kind: 'Bierwagen · Vergleich mit Nm' },
    build: () => {
      const v = esslingenVehicle(),
        nm = nmWagon(1);
      return levelState(
        curvedSiding(40, Math.PI / 3),
        [v, nm],
        [parked('esslingen', [v.id, nm.id], 'bogen', 32, 'Esslingen · Nm')],
      );
    },
  },
  {
    id: 'e2e-nm-entladung',
    title: { name: 'Testebene', kind: 'Nm · Fisch' },
    build: nmUnloading,
  },
];

function stairLevel(key: string, make: () => Vehicle): TestLevel {
  return {
    id: key + '-rangierer',
    title: { name: 'Rangierer', kind: key + ' · Bremserhaustreppe' },
    build: () => {
      const loco = falkenriedFleet()['lok-01'],
        v = make();
      const c = parked(
        'treppe',
        [v.id, loco.id],
        'bogen',
        32,
        'Rangierer · Treppe',
      );
      return levelState(
        curvedSiding(40, Math.PI / 3),
        [v, loco],
        [{ ...c, movementMode: 'shunt' }],
      );
    },
  };
}
