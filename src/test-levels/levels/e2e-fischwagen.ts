import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import {
  curvedSiding,
  falkenriedFleet,
  levelState,
  parked,
  type TestLevel,
} from '../kit';

function fishWagon(i: number) {
  return {
    ...wagonVehicle(
      wagonClasses.find((c) => c.key === 'fischwagen')!,
      {
        id: 'fischwagen-' + i,
        number: 'K.Sächs.Sts.E.B. 600145 P',
        owner: 'Testebene',
      },
    ),
    facing: i === 3 ? (-1 as const) : (1 as const),
  };
}

export function fischwagenLevel() {
  const locomotive = falkenriedFleet()['lok-01'];
  const cars = [1, 2, 3].map(fishWagon);
  return levelState(
    curvedSiding(40, Math.PI / 3),
    [locomotive, ...cars],
    [
      parked(
        'fischwagen-gerade',
        [cars[0].id],
        'bogen',
        32,
        'Fischwagen · einzelner Privatwagen',
      ),
      parked(
        'fischwagen-kurve',
        [locomotive.id, cars[1].id, cars[2].id],
        'bogen',
        120,
        'T 3 · zwei Fischwagen in Gegenorientierung',
      ),
    ],
  );
}

const level: TestLevel = {
  id: 'fischwagen',
  title: { name: 'Testebene', kind: 'Fischwagen · Sachsen' },
  build: fischwagenLevel,
};

export const levels = (): TestLevel[] => [
  level,
  { ...level, id: 'e2e-fischwagen' },
];
