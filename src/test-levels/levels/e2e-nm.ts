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
  const n = shedTrack();
  const v = nmWagon(1);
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
  id: 'e2e-nm',
  title: { name: 'Testebene', kind: 'Nm · Kühlwagen' },
  build: nmLevel,
};

export const levels = (): TestLevel[] => [
  level,
  {
    id: 'e2e-nm-entladung',
    title: { name: 'Testebene', kind: 'Nm · Seefisch' },
    build: nmUnloading,
  },
];
